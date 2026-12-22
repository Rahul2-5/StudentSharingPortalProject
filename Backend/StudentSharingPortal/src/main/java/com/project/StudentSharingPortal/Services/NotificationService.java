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
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.NoSuchElementException;

/** Tells students what happened to their uploads. */
@Service
public class NotificationService {

    static final int MAX_LISTED = 100;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private UserRepository userRepository;

    /**
     * Call after an upload's status has changed. An upload has at most one decision in the list, the
     * current one. So undoing an approval takes its notification back.
     */
    @Transactional
    public void statusChanged(StudyMaterial material, MaterialStatus status, String changedByEmail) {
        // Looked up first, because a DELETE that matches nothing locks a range in MySQL. Approving
        // several uploads at once could then deadlock.
        notificationRepository.deleteAllInBatch(
                notificationRepository.findByMaterialIdAndTypeIn(material.getId(), List.of(Type.APPROVED, Type.REJECTED)));

        User uploader = material.getUploader();
        if (status == MaterialStatus.PENDING || uploader.getEmail().equals(changedByEmail)) {
            return;
        }
        notificationRepository.save(Notification.builder()
                .recipient(uploader)
                .type(status == MaterialStatus.APPROVED ? Type.APPROVED : Type.REJECTED)
                .material(material)
                .build());
    }

    /** Call once per rating. A changed score shows up by itself, because it is read from the rating. */
    @Transactional
    public void rated(DocumentRating rating) {
        notificationRepository.save(Notification.builder()
                .recipient(rating.getMaterial().getUploader())
                .type(Type.RATED)
                .material(rating.getMaterial())
                .rating(rating)
                .build());
    }

    /** Call before an upload and its ratings are deleted, because notifications point at both. */
    @Transactional
    public void materialDeleted(Long materialId) {
        notificationRepository.deleteByMaterialId(materialId);
    }

    @Transactional(readOnly = true)
    public List<NotificationDTO> getLatest(String email) {
        return notificationRepository.findLatest(email, PageRequest.of(0, MAX_LISTED))
                .stream().map(this::toDTO).toList();
    }

    @Transactional
    public void markRead(Long id, String email) {
        find(id, email).setRead(true);
    }

    /** Up to the newest one the user has seen, so one that has just arrived stays unread. */
    @Transactional
    public void markReadUpTo(Long lastId, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new NoSuchElementException("User not found"));
        notificationRepository.markReadUpTo(user.getId(), lastId);
    }

    @Transactional
    public void delete(Long id, String email) {
        notificationRepository.delete(find(id, email));
    }

    /** Someone else's notification counts as missing. */
    private Notification find(Long id, String email) {
        return notificationRepository.findByIdAndRecipientEmail(id, email)
                .orElseThrow(() -> new NoSuchElementException("Notification not found"));
    }

    private NotificationDTO toDTO(Notification n) {
        return NotificationDTO.builder()
                .id(n.getId())
                .type(n.getType())
                .read(n.isRead())
                .createdAt(n.getCreatedAt())
                .materialId(n.getMaterial().getId())
                .materialTitle(n.getMaterial().getTitle())
                .materialCategory(n.getMaterial().getCategory())
                .score(n.getRating() != null ? n.getRating().getScore() : null)
                .build();
    }
}
