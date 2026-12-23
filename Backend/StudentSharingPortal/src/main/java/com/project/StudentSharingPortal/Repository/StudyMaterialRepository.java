package com.project.StudentSharingPortal.Repository;

import com.project.StudentSharingPortal.Entity.StudyMaterial;
import com.project.StudentSharingPortal.Entity.User;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StudyMaterialRepository extends JpaRepository<StudyMaterial, Long> {

    /** Whoever else wants to decide on it or delete it waits until this transaction ends. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM StudyMaterial s WHERE s.id = :id")
    Optional<StudyMaterial> findAndLock(@Param("id") Long id);

    List<StudyMaterial> findByUploader(User uploader);

    @Query("SELECT s FROM StudyMaterial s WHERE s.status = 'APPROVED'")
    List<StudyMaterial> findAllApproved();

    List<StudyMaterial> findAllByOrderByUploadedAtDesc();

    List<StudyMaterial> findByStatusOrderByUploadedAtDesc(StudyMaterial.MaterialStatus status);

    @Query("SELECT s FROM StudyMaterial s WHERE s.status = 'APPROVED' AND " +
           "(:keyword IS NULL OR LOWER(s.title) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(s.subject) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "OR LOWER(s.department) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(s.tags) LIKE LOWER(CONCAT('%', :keyword, '%'))) AND " +
           "(:semester IS NULL OR s.semester = :semester) AND " +
           "(:category IS NULL OR s.category = :category) " +
           "ORDER BY s.uploadedAt DESC")
    List<StudyMaterial> searchMaterials(
            @Param("keyword") String keyword,
            @Param("semester") Integer semester,
            @Param("category") StudyMaterial.Category category
    );
}
