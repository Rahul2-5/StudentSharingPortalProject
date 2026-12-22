package com.project.StudentSharingPortal.DTO;

import com.project.StudentSharingPortal.Entity.Notification;
import com.project.StudentSharingPortal.Entity.StudyMaterial;
import lombok.*;

import java.time.Instant;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NotificationDTO {
    private Long id;
    private Notification.Type type;
    private boolean read;
    private Instant createdAt;
    private Long materialId;
    private String materialTitle;
    private StudyMaterial.Category materialCategory;
    /** 1 to 5, only for RATED. Who gave it is never sent. */
    private Integer score;
}
