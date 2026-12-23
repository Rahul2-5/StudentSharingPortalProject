package com.project.StudentSharingPortal.Entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.DynamicUpdate;

import java.time.LocalDateTime;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Table(name = "study_materials")
@DynamicUpdate // Writes only what has changed, so counting a download can't undo a decision made at the same moment.
public class StudyMaterial {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(length = 1000)
    private String description;

    @Column(nullable = false)
    private String fileName;

    @Column(nullable = false)
    private String filePath;

    private String fileType;

    private Long fileSize;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Category category;

    private String subject;

    private String department;

    /** Comma-separated, so keyword search can match it directly. The API exposes a list. */
    @Column(length = 500)
    private String tags;

    private Integer semester;

    @Builder.Default
    private Integer downloadCount = 0;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "uploader_id", nullable = false)
    private User uploader;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private MaterialStatus status = MaterialStatus.PENDING;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime uploadedAt;

    @Column(columnDefinition = "LONGTEXT")
    private String aiSummary;

    private LocalDateTime aiSummaryGeneratedAt;

    /**
     * MySQL stores this as an ENUM column, which ddl-auto=update does not change. After adding a
     * value, update existing databases by hand, for example:
     * ALTER TABLE study_materials MODIFY category ENUM('PDF','IMAGE','PPT','OTHER') NOT NULL;
     */
    public enum Category {
        PDF, IMAGE, PPT, OTHER
    }

    public enum MaterialStatus {
        PENDING, APPROVED, REJECTED
    }
}
