package com.project.StudentSharingPortal.Services;

import com.project.StudentSharingPortal.DTO.StudyMaterialDTO;
import com.project.StudentSharingPortal.Entity.StudyMaterial;
import com.project.StudentSharingPortal.Entity.User;
import com.project.StudentSharingPortal.Repository.DocumentRatingRepository;
import com.project.StudentSharingPortal.Repository.StudyMaterialRepository;
import com.project.StudentSharingPortal.Repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.api.io.TempDir;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Optional;
import java.util.stream.IntStream;
import java.util.stream.Stream;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
class StudyMaterialServiceUploadTest {

    private static final String EMAIL = "t@test.com";

    @Mock
    private StudyMaterialRepository studyMaterialRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private DocumentRatingRepository ratingRepository;

    @Mock
    private NotificationService notificationService;

    @Spy
    private TransactionTemplate transactionTemplate = new TransactionTemplate(mock(PlatformTransactionManager.class));

    @Spy private FileStorage fileStorage = new FileStorage();

    @InjectMocks
    private StudyMaterialService studyMaterialService;

    @TempDir
    private Path uploadDir;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(fileStorage, "uploadDir", uploadDir.toString());
        lenient().when(userRepository.findByEmail(EMAIL))
                .thenReturn(Optional.of(User.builder().id(1L).name("Test User").email(EMAIL).build()));
        lenient().when(studyMaterialRepository.save(any(StudyMaterial.class))).thenAnswer(call -> call.getArgument(0));
    }

    private StudyMaterialDTO upload(String department, List<String> tags) throws IOException {
        MockMultipartFile file = new MockMultipartFile("file", "notes.pdf", "application/pdf", new byte[]{1});
        return studyMaterialService.upload(file, "Notes", null, StudyMaterial.Category.OTHER, "OS", department, 3, tags, EMAIL);
    }

    private long storedFiles() throws IOException {
        try (Stream<Path> files = Files.list(uploadDir)) {
            return files.count();
        }
    }

    @Test
    void theAdminsAreAskedToReviewANewUpload() throws IOException {
        upload(null, null);

        verify(notificationService).submitted(any(StudyMaterial.class));
    }

    @Test
    void savesDepartmentAndCleansTags() throws IOException {
        StudyMaterialDTO dto = upload("  Computer Science ", List.of(" notes ", "Exam", "", "NOTES", "unit 1,revision"));

        assertEquals("Computer Science", dto.getDepartment());
        assertEquals(List.of("notes", "Exam", "unit 1", "revision"), dto.getTags());
    }

    @Test
    void departmentAndTagsAreOptional() throws IOException {
        StudyMaterialDTO dto = upload(null, null);

        assertNull(dto.getDepartment());
        assertEquals(List.of(), dto.getTags());
    }

    @Test
    void rejectsTooManyOrTooLongValuesWithoutStoringTheFile() throws IOException {
        List<String> tooMany = IntStream.rangeClosed(1, 11).mapToObj(i -> "tag" + i).toList();

        assertThrows(IllegalArgumentException.class, () -> upload(null, tooMany));
        assertThrows(IllegalArgumentException.class, () -> upload(null, List.of("x".repeat(41))));
        assertThrows(IllegalArgumentException.class, () -> upload("x".repeat(101), null));
        assertEquals(0, storedFiles());
    }

    @Test
    void longestAllowedTagsFitTheColumn() throws IOException {
        List<String> longest = IntStream.range(0, 10).mapToObj(i -> i + "x".repeat(39)).toList();

        assertEquals(longest, upload(null, longest).getTags());
    }
}
