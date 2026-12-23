package com.project.StudentSharingPortal.Services;

import com.project.StudentSharingPortal.DTO.NotificationDTO;
import com.project.StudentSharingPortal.Entity.DocumentRating;
import com.project.StudentSharingPortal.Entity.Notification;
import com.project.StudentSharingPortal.Entity.Notification.Type;
import com.project.StudentSharingPortal.Entity.StudyMaterial;
import com.project.StudentSharingPortal.Entity.StudyMaterial.MaterialStatus;
import com.project.StudentSharingPortal.Entity.User;
import com.project.StudentSharingPortal.Repository.NotificationRepository;
import com.project.StudentSharingPortal.Repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InOrder;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;

import java.util.Arrays;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoMoreInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class NotificationServiceTest {

    private static final List<Type> ABOUT_THE_STATUS = List.of(Type.SUBMITTED, Type.APPROVED, Type.REJECTED);

    @Mock private NotificationRepository notificationRepository;
    @Mock private UserRepository userRepository;
    @Mock private ApplicationEventPublisher events;

    @InjectMocks
    private NotificationService service;

    private final User asha = User.builder().id(1L).email("asha@test.com").build();
    private final User admin = User.builder().id(7L).email("admin@test.com").role("ADMIN").build();
    private final User otherAdmin = User.builder().id(8L).email("other@test.com").role("ADMIN").build();
    private final StudyMaterial notes = StudyMaterial.builder().id(10L).title("Notes")
            .category(StudyMaterial.Category.PDF).uploader(asha).build();

    private Notification saved() {
        ArgumentCaptor<Notification> captor = ArgumentCaptor.forClass(Notification.class);
        verify(notificationRepository).save(captor.capture());
        return captor.getValue();
    }

    private void assertRefreshed(User... users) {
        for (User user : users) {
            verify(events).publishEvent(new LiveNotifications.Changed(user.getEmail()));
        }
        verifyNoMoreInteractions(events);
    }

    private List<Notification> earlier(Type type, User... recipients) {
        List<Notification> earlier = Arrays.stream(recipients)
                .map(recipient -> Notification.builder().type(type).recipient(recipient).material(notes).build()).toList();
        when(notificationRepository.findByMaterialIdAndTypeIn(10L, ABOUT_THE_STATUS)).thenReturn(earlier);
        return earlier;
    }

    @Test
    void everyAdminIsAskedToReviewANewUpload() {
        when(userRepository.findByRole("ADMIN")).thenReturn(List.of(admin, otherAdmin));

        service.submitted(notes);

        ArgumentCaptor<Notification> alerts = ArgumentCaptor.forClass(Notification.class);
        verify(notificationRepository, times(2)).save(alerts.capture());
        assertEquals(List.of(admin, otherAdmin), alerts.getAllValues().stream().map(Notification::getRecipient).toList());
        for (Notification alert : alerts.getAllValues()) {
            assertEquals(Type.SUBMITTED, alert.getType());
            assertEquals(notes, alert.getMaterial());
            assertFalse(alert.isRead());
        }
        assertRefreshed(admin, otherAdmin);
    }

    @Test
    void adminsAreNotAskedToReviewTheirOwnUpload() {
        when(userRepository.findByRole("ADMIN")).thenReturn(List.of(asha, admin));

        service.submitted(notes);

        assertEquals(admin, saved().getRecipient());
    }

    @Test
    void nobodyIsAskedAnyMoreOnceAnAdminHasDecided() {
        List<Notification> alerts = earlier(Type.SUBMITTED, admin, otherAdmin);

        service.statusChanged(notes, MaterialStatus.APPROVED, "admin@test.com");

        verify(notificationRepository).deleteAllInBatch(alerts);
        assertEquals(asha, saved().getRecipient());
        assertRefreshed(admin, otherAdmin, asha);
    }

    @Test
    void aDecisionReplacesTheEarlierOne() {
        List<Notification> earlier = earlier(Type.APPROVED, asha);

        service.statusChanged(notes, MaterialStatus.REJECTED, "admin@test.com");

        InOrder order = inOrder(notificationRepository);
        order.verify(notificationRepository).deleteAllInBatch(earlier);
        order.verify(notificationRepository).save(any());
        Notification notification = saved();
        assertEquals(Type.REJECTED, notification.getType());
        assertEquals(asha, notification.getRecipient());
        assertFalse(notification.isRead());
    }

    @Test
    void movingBackToPendingTakesTheDecisionBackAndAsksTheOtherAdmins() {
        List<Notification> earlier = earlier(Type.APPROVED, asha);
        when(userRepository.findByRole("ADMIN")).thenReturn(List.of(admin, otherAdmin));

        service.statusChanged(notes, MaterialStatus.PENDING, "admin@test.com");

        verify(notificationRepository).deleteAllInBatch(earlier);
        assertEquals(Type.SUBMITTED, saved().getType());
        assertEquals(otherAdmin, saved().getRecipient());
        assertRefreshed(asha, otherAdmin);
    }

    @Test
    void everyoneWithANotificationAboutADeletedUploadLosesIt() {
        when(notificationRepository.findRecipientEmails(10L)).thenReturn(List.of("admin@test.com", "asha@test.com"));

        service.materialDeleted(10L);

        verify(notificationRepository).deleteByMaterialId(10L);
        assertRefreshed(admin, asha);
    }

    @Test
    void adminsAreNotToldAboutTheirOwnDecisions() {
        service.statusChanged(notes, MaterialStatus.APPROVED, "asha@test.com");

        verify(notificationRepository, never()).save(any());
    }

    @Test
    void aRatingTellsTheUploaderTheScoreButNotTheRater() {
        User ravi = User.builder().id(2L).name("Ravi Kumar").email("ravi@test.com").build();
        DocumentRating rating = DocumentRating.builder().id(5L).material(notes).rater(ravi).score(4).build();

        service.rated(rating, true);

        Notification notification = saved();
        assertEquals(asha, notification.getRecipient());
        assertRefreshed(asha);
        rating.setScore(5);
        when(notificationRepository.findLatest(eq("asha@test.com"), any())).thenReturn(List.of(notification));
        NotificationDTO dto = service.getLatest("asha@test.com").get(0);
        assertEquals(5, dto.getScore());
        assertEquals("Notes", dto.getMaterialTitle());
        assertFalse(dto.toString().contains("Ravi"));
    }

    @Test
    void aChangedScoreIsNoSecondNotification() {
        service.rated(DocumentRating.builder().id(5L).material(notes).score(3).build(), false);

        verify(notificationRepository, never()).save(any());
        assertRefreshed(asha);
    }

    @Test
    void decisionsHaveNoScore() {
        when(notificationRepository.findLatest(eq("asha@test.com"), any())).thenReturn(List.of(
                Notification.builder().id(1L).type(Type.APPROVED).recipient(asha).material(notes).build()));

        assertNull(service.getLatest("asha@test.com").get(0).getScore());
    }

    @Test
    void marksOnlyTheUsersOwnNotifications() {
        Notification mine = Notification.builder().id(1L).recipient(asha).material(notes).build();
        when(notificationRepository.findByIdAndRecipientEmail(1L, "asha@test.com")).thenReturn(Optional.of(mine));
        when(notificationRepository.findByIdAndRecipientEmail(1L, "ravi@test.com")).thenReturn(Optional.empty());

        service.markRead(1L, "asha@test.com");
        assertTrue(mine.isRead());

        assertThrows(NoSuchElementException.class, () -> service.markRead(1L, "ravi@test.com"));
        assertThrows(NoSuchElementException.class, () -> service.delete(1L, "ravi@test.com"));
        verify(notificationRepository, never()).delete(any());
    }
}
