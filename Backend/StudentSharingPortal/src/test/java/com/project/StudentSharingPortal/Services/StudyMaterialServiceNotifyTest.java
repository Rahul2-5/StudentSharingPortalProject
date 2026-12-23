package com.project.StudentSharingPortal.Services;

import com.project.StudentSharingPortal.Entity.DocumentRating;
import com.project.StudentSharingPortal.Entity.StudyMaterial;
import com.project.StudentSharingPortal.Entity.StudyMaterial.MaterialStatus;
import com.project.StudentSharingPortal.Entity.User;
import com.project.StudentSharingPortal.Repository.DocumentRatingRepository;
import com.project.StudentSharingPortal.Repository.StudyMaterialRepository;
import com.project.StudentSharingPortal.Repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

/** Which changes to an upload tell its uploader. */
@ExtendWith(MockitoExtension.class)
class StudyMaterialServiceNotifyTest {

    @Mock private StudyMaterialRepository studyMaterialRepository;
    @Mock private UserRepository userRepository;
    @Mock private DocumentRatingRepository ratingRepository;
    @Mock private NotificationService notificationService;
    @Spy private TransactionTemplate transactionTemplate = new TransactionTemplate(mock(PlatformTransactionManager.class));

    @InjectMocks
    private StudyMaterialService service;

    private final User ravi = User.builder().id(2L).email("ravi@test.com").build();
    private StudyMaterial notes;

    @BeforeEach
    void setUp() {
        User asha = User.builder().id(1L).email("asha@test.com").build();
        notes = StudyMaterial.builder().id(10L).uploader(asha).status(MaterialStatus.PENDING).build();
        lenient().when(studyMaterialRepository.findAndLock(10L)).thenReturn(Optional.of(notes));
        lenient().when(studyMaterialRepository.findById(10L)).thenReturn(Optional.of(notes));
        lenient().when(userRepository.findByEmail("ravi@test.com")).thenReturn(Optional.of(ravi));
        lenient().when(ratingRepository.save(any())).thenAnswer(call -> call.getArgument(0));
    }

    @Test
    void aNewStatusIsTold() {
        assertEquals(MaterialStatus.APPROVED, service.updateStatus(10L, MaterialStatus.APPROVED, "admin@test.com").getStatus());

        verify(studyMaterialRepository).findAndLock(10L);
        verify(notificationService).statusChanged(notes, MaterialStatus.APPROVED, "admin@test.com");
    }

    @Test
    void theSameStatusAgainIsNotTold() {
        service.updateStatus(10L, MaterialStatus.PENDING, "admin@test.com");

        verifyNoInteractions(notificationService);
    }

    @Test
    void theFirstRatingIsTold() {
        notes.setStatus(MaterialStatus.APPROVED);
        when(ratingRepository.findByMaterialAndRater(notes, ravi)).thenReturn(Optional.empty());

        service.rateMaterial(10L, "ravi@test.com", 4);

        verify(notificationService).rated(any(), eq(true));
    }

    @Test
    void aChangedRatingIsNoNews() {
        notes.setStatus(MaterialStatus.APPROVED);
        DocumentRating earlier = DocumentRating.builder().id(5L).material(notes).rater(ravi).score(2).build();
        when(ratingRepository.findByMaterialAndRater(notes, ravi)).thenReturn(Optional.of(earlier));

        service.rateMaterial(10L, "ravi@test.com", 5);

        assertEquals(5, earlier.getScore());
        verify(notificationService).rated(earlier, false);
    }

    @Test
    void uploadersCannotRateTheirOwnUpload() {
        lenient().when(userRepository.findByEmail("asha@test.com")).thenReturn(Optional.of(notes.getUploader()));

        assertThrows(RuntimeException.class, () -> service.rateMaterial(10L, "asha@test.com", 5));
        verifyNoInteractions(notificationService);
    }
}
