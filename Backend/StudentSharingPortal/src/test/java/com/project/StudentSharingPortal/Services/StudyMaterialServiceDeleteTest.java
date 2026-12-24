package com.project.StudentSharingPortal.Services;

import com.project.StudentSharingPortal.Entity.StudyMaterial;
import com.project.StudentSharingPortal.Entity.User;
import com.project.StudentSharingPortal.Repository.DocumentRatingRepository;
import com.project.StudentSharingPortal.Repository.StudyMaterialRepository;
import com.project.StudentSharingPortal.Repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.api.io.TempDir;
import org.mockito.InOrder;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class StudyMaterialServiceDeleteTest {

    private static final PlatformTransactionManager TRANSACTIONS = mock(PlatformTransactionManager.class);

    @Mock private StudyMaterialRepository studyMaterialRepository;
    @Mock private UserRepository userRepository;
    @Mock private DocumentRatingRepository ratingRepository;
    @Mock private NotificationService notificationService;
    @Spy private TransactionTemplate transactionTemplate = new TransactionTemplate(TRANSACTIONS);

    @Spy private FileStorage fileStorage = new FileStorage();

    @InjectMocks
    private StudyMaterialService service;

    @TempDir
    private Path uploads;
    private Path file;

    @BeforeEach
    void setUp() throws IOException {
        file = Files.writeString(uploads.resolve("notes.pdf"), "notes");
        User uploader = User.builder().id(1L).email("asha@test.com").role("STUDENT").build();
        Optional<StudyMaterial> notes = Optional.of(
                StudyMaterial.builder().id(10L).uploader(uploader).filePath(file.toString()).build());
        when(studyMaterialRepository.findById(10L)).thenReturn(notes);
        lenient().when(studyMaterialRepository.findAndLock(10L)).thenReturn(notes);
        signedInAs(uploader);
    }

    private void signedInAs(User user) {
        lenient().when(userRepository.findByEmail(user.getEmail())).thenReturn(Optional.of(user));
    }

    @Test
    void removesNotificationsThenRatingsThenMaterialThenFile() {
        doAnswer(call -> {
            assertTrue(Files.exists(file), "the file must outlive the database row");
            return null;
        }).when(studyMaterialRepository).deleteById(10L);

        service.delete(10L, "asha@test.com");

        InOrder order = inOrder(notificationService, ratingRepository, studyMaterialRepository);
        order.verify(studyMaterialRepository).findAndLock(10L);
        order.verify(notificationService).materialDeleted(10L);
        order.verify(ratingRepository).deleteByMaterialId(10L);
        order.verify(studyMaterialRepository).deleteById(10L);
        assertFalse(Files.exists(file));
    }

    @Test
    void keepsTheFileWhenTheDatabaseRefuses() {
        doThrow(new DataIntegrityViolationException("still in use")).when(studyMaterialRepository).deleteById(10L);

        assertThrows(DataIntegrityViolationException.class, () -> service.delete(10L, "asha@test.com"));

        verify(TRANSACTIONS).rollback(any());
        assertTrue(Files.exists(file));
    }

    @Test
    void otherStudentsCannotDelete() {
        signedInAs(User.builder().id(2L).email("ravi@test.com").role("STUDENT").build());

        assertThrows(RuntimeException.class, () -> service.delete(10L, "ravi@test.com"));

        verify(ratingRepository, never()).deleteByMaterialId(anyLong());
        verify(studyMaterialRepository, never()).deleteById(anyLong());
        assertTrue(Files.exists(file));
    }

    @Test
    void adminsCanDelete() {
        signedInAs(User.builder().id(3L).email("admin@test.com").role("ADMIN").build());

        service.delete(10L, "admin@test.com");

        verify(studyMaterialRepository).deleteById(10L);
        assertFalse(Files.exists(file));
    }
}
