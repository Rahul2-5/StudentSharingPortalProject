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

/** Tells students what happened to their uploads, and admins which ones wait for them. */
@Service
public class NotificationService {

    static final int MAX_LISTED = 100;

    /** Out of date as soon as the status changes. */
    private static final List<Type> ABOUT_THE_STATUS = List.of(Type.SUBMITTED, Type.APPROVED, Type.REJECTED);

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private UserRepository userRepository;

    /** Call after a new upload is saved. */
    @Transactional
    public void submitted(StudyMaterial material) {
        askForReview(material, material.getUploader().getEmail());
    }

    /**
     * Call after an upload's status has changed. The list says only what is true now. Once an admin has
     * decided, nobody is asked for a review any more. An upload has at most one decision, the current
     * one, so undoing an approval takes its notification back and asks the other admins again.
     */
    @Transactional
    public void statusChanged(StudyMaterial material, MaterialStatus status, String changedByEmail) {
        // Looked up first, because a DELETE that matches nothing locks a range in MySQL. Approving
        // several uploads at once could then deadlock.
        notificationRepository.deleteAllInBatch(
                notificationRepository.findByMaterialIdAndTypeIn(material.getId(), ABOUT_THE_STATUS));

        if (status == MaterialStatus.PENDING) {
            askForReview(material, changedByEmail);
        } else if (!material.getUploader().getEmail().equals(changedByEmail)) {
            add(material.getUploader(), status == MaterialStatus.APPROVED ? Type.APPROVED : Type.REJECTED, material, null);
        }
    }

    /** Call once per rating. A changed score shows up by itself, because it is read from the rating. */
    @Transactional
    public void rated(DocumentRating rating) {
        add(rating.getMaterial().getUploader(), Type.RATED, rating.getMaterial(), rating);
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

    /** Asks every admin, except the uploader and the one who has just moved the upload back. */
    private void askForReview(StudyMaterial material, String changedByEmail) {
        List<String> notAsked = List.of(material.getUploader().getEmail(), changedByEmail);
        userRepository.findByRole("ADMIN").stream()
                .filter(admin -> !notAsked.contains(admin.getEmail()))
                .forEach(admin -> add(admin, Type.SUBMITTED, material, null));
    }

    private void add(User recipient, Type type, StudyMaterial material, DocumentRating rating) {
        notificationRepository.save(Notification.builder()
                .recipient(recipient)
                .type(type)
                .material(material)
                .rating(rating)
                .build());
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
