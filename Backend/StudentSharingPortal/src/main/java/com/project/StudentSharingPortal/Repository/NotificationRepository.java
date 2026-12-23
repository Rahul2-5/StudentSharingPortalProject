package com.project.StudentSharingPortal.Repository;

import com.project.StudentSharingPortal.Entity.Notification;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {

    @Query("SELECT n FROM Notification n JOIN FETCH n.material LEFT JOIN FETCH n.rating " +
            "WHERE n.recipient.email = :email ORDER BY n.id DESC")
    List<Notification> findLatest(@Param("email") String email, Pageable page);

    Optional<Notification> findByIdAndRecipientEmail(Long id, String email);

    @EntityGraph(attributePaths = "recipient")
    List<Notification> findByMaterialIdAndTypeIn(Long materialId, List<Notification.Type> types);

    @Query("SELECT DISTINCT n.recipient.email FROM Notification n WHERE n.material.id = :materialId")
    List<String> findRecipientEmails(@Param("materialId") Long materialId);

    @Modifying
    @Query("UPDATE Notification n SET n.read = true WHERE n.recipient.id = :recipientId AND n.id <= :lastId AND n.read = false")
    void markReadUpTo(@Param("recipientId") Long recipientId, @Param("lastId") Long lastId);

    @Modifying
    @Query("DELETE FROM Notification n WHERE n.material.id = :materialId")
    void deleteByMaterialId(@Param("materialId") Long materialId);
}
