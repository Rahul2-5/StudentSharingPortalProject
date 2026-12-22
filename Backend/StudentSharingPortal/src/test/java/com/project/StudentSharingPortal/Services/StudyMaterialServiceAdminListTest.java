package com.project.StudentSharingPortal.Services;

import com.project.StudentSharingPortal.DTO.StudyMaterialDTO;
import com.project.StudentSharingPortal.Entity.StudyMaterial;
import com.project.StudentSharingPortal.Entity.StudyMaterial.MaterialStatus;
import com.project.StudentSharingPortal.Entity.User;
import com.project.StudentSharingPortal.Repository.DocumentRatingRepository;
import com.project.StudentSharingPortal.Repository.StudyMaterialRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class StudyMaterialServiceAdminListTest {

    @Mock private StudyMaterialRepository studyMaterialRepository;
    @Mock private DocumentRatingRepository ratingRepository;

    @InjectMocks
    private StudyMaterialService service;

    private StudyMaterial material(long id, MaterialStatus status) {
        User uploader = User.builder().id(1L).name("Asha").email("asha@test.com").build();
        return StudyMaterial.builder().id(id).title("Notes " + id).status(status).uploader(uploader).build();
    }

    @Test
    void listsUploadsOfEveryStatusInRepositoryOrder() {
        when(studyMaterialRepository.findAllByOrderByUploadedAtDesc()).thenReturn(List.of(
                material(3, MaterialStatus.REJECTED), material(2, MaterialStatus.APPROVED), material(1, MaterialStatus.PENDING)));

        List<StudyMaterialDTO> uploads = service.getAllMaterials();

        assertEquals(List.of(3L, 2L, 1L), uploads.stream().map(StudyMaterialDTO::getId).toList());
        assertEquals(List.of(MaterialStatus.REJECTED, MaterialStatus.APPROVED, MaterialStatus.PENDING),
                uploads.stream().map(StudyMaterialDTO::getStatus).toList());
    }
}
