package com.project.StudentSharingPortal.Services;

import com.project.StudentSharingPortal.Entity.StudyMaterial;
import com.project.StudentSharingPortal.Entity.StudyMaterial.MaterialStatus;
import com.project.StudentSharingPortal.Entity.User;
import com.project.StudentSharingPortal.Repository.DocumentRatingRepository;
import com.project.StudentSharingPortal.Repository.StudyMaterialRepository;
import com.project.StudentSharingPortal.Repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.api.io.TempDir;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.NoSuchElementException;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

/** Who can open, preview and download a material. A null email is a visitor without an account. */
@ExtendWith(MockitoExtension.class)
class StudyMaterialServiceVisibilityTest {

    @Mock private StudyMaterialRepository studyMaterialRepository;
    @Mock private UserRepository userRepository;
    @Mock private DocumentRatingRepository ratingRepository;

    @Spy private FileStorage fileStorage = new FileStorage();

    @InjectMocks
    private StudyMaterialService service;

    @TempDir
    private Path uploads;
    private StudyMaterial material;

    @BeforeEach
    void setUp() throws IOException {
        User uploader = user(1L, "asha@test.com", "STUDENT");
        user(2L, "ravi@test.com", "STUDENT");
        user(3L, "admin@test.com", "ADMIN");
        Path file = Files.writeString(uploads.resolve("notes.pdf"), "notes");
        material = StudyMaterial.builder().id(10L).uploader(uploader).filePath(file.toString()).downloadCount(0).build();
        when(studyMaterialRepository.findById(10L)).thenReturn(Optional.of(material));
    }

    private User user(Long id, String email, String role) {
        User user = User.builder().id(id).email(email).role(role).build();
        lenient().when(userRepository.findByEmail(email)).thenReturn(Optional.of(user));
        return user;
    }

    private void assertCanOpen(String email) throws IOException {
        assertEquals(10L, service.getById(10L, email).getId());
        assertTrue(service.preview(10L, email).exists());
        assertTrue(service.download(10L, email).exists());
    }

    private void assertHiddenFrom(String email) {
        assertThrows(NoSuchElementException.class, () -> service.getById(10L, email));
        assertThrows(NoSuchElementException.class, () -> service.preview(10L, email));
        assertThrows(NoSuchElementException.class, () -> service.download(10L, email));
        assertThrows(NoSuchElementException.class, () -> service.rateMaterial(10L, email, 5));
    }

    @Test
    void everyoneCanOpenAnApprovedMaterial() throws IOException {
        material.setStatus(MaterialStatus.APPROVED);

        assertCanOpen(null);
        assertCanOpen("ravi@test.com");
        assertEquals(2, material.getDownloadCount());
    }

    @ParameterizedTest
    @EnumSource(value = MaterialStatus.class, names = "APPROVED", mode = EnumSource.Mode.EXCLUDE)
    void onlyTheUploaderAndAdminsCanOpenTheOthers(MaterialStatus status) throws IOException {
        material.setStatus(status);

        assertHiddenFrom(null);
        assertHiddenFrom("ravi@test.com");
        assertHiddenFrom("deleted@test.com");
        verify(studyMaterialRepository, never()).save(any());
        verify(ratingRepository, never()).save(any());

        assertCanOpen("asha@test.com");
        assertCanOpen("admin@test.com");
    }
}
