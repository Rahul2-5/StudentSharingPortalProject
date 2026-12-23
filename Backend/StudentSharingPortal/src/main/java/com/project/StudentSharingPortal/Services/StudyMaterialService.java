package com.project.StudentSharingPortal.Services;

import com.project.StudentSharingPortal.DTO.StudyMaterialDTO;
import com.project.StudentSharingPortal.Entity.DocumentRating;
import com.project.StudentSharingPortal.Entity.StudyMaterial;
import com.project.StudentSharingPortal.Entity.User;
import com.project.StudentSharingPortal.Repository.DocumentRatingRepository;
import com.project.StudentSharingPortal.Repository.StudyMaterialRepository;
import com.project.StudentSharingPortal.Repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.*;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.NoSuchElementException;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class StudyMaterialService {

    private static final Logger log = LoggerFactory.getLogger(StudyMaterialService.class);

    static final int MAX_TAGS = 10;
    static final int MAX_TAG_LENGTH = 40;
    static final int MAX_DEPARTMENT_LENGTH = 100;

    @Autowired
    private StudyMaterialRepository studyMaterialRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DocumentRatingRepository ratingRepository;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private TransactionTemplate transactionTemplate;

    @Value("${file.upload-dir}")
    private String uploadDir;

    public StudyMaterialDTO upload(MultipartFile file,
                                   String title,
                                   String description,
                                   StudyMaterial.Category category,
                                   String subject,
                                   String department,
                                   Integer semester,
                                   List<String> tags,
                                   String uploaderEmail) throws IOException {

        // Validate before anything is written to disk
        String storedTags = joinTags(tags);
        String storedDepartment = department == null || department.isBlank() ? null : department.trim();
        if (storedDepartment != null && storedDepartment.length() > MAX_DEPARTMENT_LENGTH) {
            throw new IllegalArgumentException("Department must be " + MAX_DEPARTMENT_LENGTH + " characters or fewer");
        }

        User uploader = userRepository.findByEmail(uploaderEmail)
                .orElseThrow(() -> new RuntimeException("Uploader not found"));

        // Create upload directory if it doesn't exist
        Path uploadPath = Paths.get(uploadDir);
        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }

        // Generate unique filename
        String originalFilename = file.getOriginalFilename();
        String extension = "";
        if (originalFilename != null && originalFilename.contains(".")) {
            extension = originalFilename.substring(originalFilename.lastIndexOf("."));
        }
        String storedFileName = UUID.randomUUID().toString() + extension;
        Path filePath = uploadPath.resolve(storedFileName);
        Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

        StudyMaterial material = StudyMaterial.builder()
                .title(title)
                .description(description)
                .fileName(originalFilename)
                .filePath(filePath.toString())
                .fileType(file.getContentType())
                .fileSize(file.getSize())
                .category(category)
                .subject(subject)
                .department(storedDepartment)
                .tags(storedTags)
                .semester(semester)
                .downloadCount(0)
                .uploader(uploader)
                .build();

        return toDTO(transactionTemplate.execute(status -> {
            StudyMaterial saved = studyMaterialRepository.save(material);
            notificationService.submitted(saved);
            return saved;
        }));
    }

    /** Trims tags and drops blanks and case-insensitive duplicates, keeping the order they were entered. */
    private static String joinTags(List<String> tags) {
        if (tags == null) {
            return null;
        }
        Map<String, String> unique = new LinkedHashMap<>();
        for (String entry : tags) {
            for (String tag : splitTags(entry)) {
                if (tag.length() > MAX_TAG_LENGTH) {
                    throw new IllegalArgumentException("Each tag must be " + MAX_TAG_LENGTH + " characters or fewer");
                }
                unique.putIfAbsent(tag.toLowerCase(Locale.ROOT), tag);
            }
        }
        if (unique.size() > MAX_TAGS) {
            throw new IllegalArgumentException("You can add up to " + MAX_TAGS + " tags");
        }
        return unique.isEmpty() ? null : String.join(", ", unique.values());
    }

    private static List<String> splitTags(String tags) {
        if (tags == null) {
            return List.of();
        }
        return Arrays.stream(tags.split(",")).map(String::trim).filter(tag -> !tag.isEmpty()).toList();
    }

    public List<StudyMaterialDTO> getAll() {
        return studyMaterialRepository.findAllApproved()
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    public List<StudyMaterialDTO> search(String keyword, Integer semester, StudyMaterial.Category category) {
        return studyMaterialRepository.searchMaterials(keyword, semester, category)
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    /**
     * The material, if this person may open it. Approved ones are for everyone, with or without an
     * account. Others are only for their uploader and for admins, and anyone else is told that they
     * don't exist.
     *
     * @param viewerEmail null for a visitor who isn't logged in
     */
    private StudyMaterial findVisible(Long id, String viewerEmail) {
        return studyMaterialRepository.findById(id)
                .filter(material -> material.getStatus() == StudyMaterial.MaterialStatus.APPROVED
                        || isUploaderOrAdmin(material, viewerEmail))
                .orElseThrow(() -> new NoSuchElementException("Material not found with id: " + id));
    }

    private boolean isUploaderOrAdmin(StudyMaterial material, String email) {
        return email != null && (material.getUploader().getEmail().equals(email)
                || userRepository.findByEmail(email).filter(user -> "ADMIN".equals(user.getRole())).isPresent());
    }

    public StudyMaterialDTO getById(Long id, String viewerEmail) {
        return toDTO(findVisible(id, viewerEmail));
    }

    public Resource download(Long id, String viewerEmail) throws MalformedURLException {
        StudyMaterial material = findVisible(id, viewerEmail);

        material.setDownloadCount(material.getDownloadCount() + 1);
        studyMaterialRepository.save(material);

        return loadResource(material);
    }

    /** Load the file for inline preview WITHOUT counting it as a download. */
    public Resource preview(Long id, String viewerEmail) throws MalformedURLException {
        return loadResource(findVisible(id, viewerEmail));
    }

    /** The stored MIME type (e.g. application/pdf) used to render a preview. */
    public String getContentType(Long id) {
        StudyMaterial material = studyMaterialRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Material not found"));
        return material.getFileType();
    }

    private Resource loadResource(StudyMaterial material) throws MalformedURLException {
        Path filePath = Paths.get(material.getFilePath());
        Resource resource = new UrlResource(filePath.toUri());

        if (resource.exists() && resource.isReadable()) {
            return resource;
        } else {
            throw new RuntimeException("Could not read file: " + material.getFileName());
        }
    }

    public void delete(Long id, String requesterEmail) {
        StudyMaterial material = studyMaterialRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Material not found"));

        User requester = userRepository.findByEmail(requesterEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        boolean isOwner = material.getUploader().getEmail().equals(requesterEmail);
        boolean isAdmin = "ADMIN".equals(requester.getRole());
        if (!isOwner && !isAdmin) {
            throw new RuntimeException("You are not authorized to delete this material");
        }

        // Notifications point at ratings, and both point at the material, so they go in this order.
        // All are removed together or not at all, and nobody can decide on the material meanwhile.
        transactionTemplate.executeWithoutResult(status -> {
            studyMaterialRepository.findAndLock(id).orElseThrow(() -> new RuntimeException("Material not found"));
            notificationService.materialDeleted(id);
            ratingRepository.deleteByMaterialId(id);
            studyMaterialRepository.deleteById(id);
        });

        // The file cannot be restored, so it goes only once the database has let go of the material.
        try {
            Files.deleteIfExists(Paths.get(material.getFilePath()));
        } catch (IOException e) {
            log.warn("Material {} was deleted, but its file {} could not be removed", id, material.getFilePath(), e);
        }
    }

    public List<StudyMaterialDTO> getMyUploads(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return studyMaterialRepository.findByUploader(user)
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    /** Every upload, whatever its status. For admins only. */
    public List<StudyMaterialDTO> getAllMaterials() {
        return studyMaterialRepository.findAllByOrderByUploadedAtDesc()
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    public List<StudyMaterialDTO> getPendingMaterials() {
        return studyMaterialRepository.findByStatusOrderByUploadedAtDesc(StudyMaterial.MaterialStatus.PENDING)
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    public StudyMaterialDTO updateStatus(Long id, StudyMaterial.MaterialStatus status, String adminEmail) {
        StudyMaterial changed = transactionTemplate.execute(transaction -> {
            // Locked, because every admin hears of an upload at the same moment and may decide at the same moment.
            StudyMaterial material = studyMaterialRepository.findAndLock(id)
                    .orElseThrow(() -> new RuntimeException("Material not found with id: " + id));
            if (material.getStatus() != status) {
                material.setStatus(status);
                notificationService.statusChanged(material, status, adminEmail);
            }
            return material;
        });
        return toDTO(changed);
    }

    public StudyMaterialDTO rateMaterial(Long materialId, String raterEmail, int score) {
        if (score < 1 || score > 5) {
            throw new RuntimeException("Rating score must be between 1 and 5");
        }

        StudyMaterial material = findVisible(materialId, raterEmail);

        User rater = userRepository.findByEmail(raterEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Prevent self-rating
        if (material.getUploader().getEmail().equals(raterEmail)) {
            throw new RuntimeException("You cannot rate your own uploaded document");
        }

        // Update existing rating or create a new one
        DocumentRating rating = ratingRepository.findByMaterialAndRater(material, rater)
                .orElse(DocumentRating.builder()
                        .material(material)
                        .rater(rater)
                        .build());
        boolean isNew = rating.getId() == null;
        rating.setScore(score);
        transactionTemplate.executeWithoutResult(status -> notificationService.rated(ratingRepository.save(rating), isNew));

        return toDTO(material);
    }

    public StudyMaterialDTO toDTO(StudyMaterial m) {
        Double avg = ratingRepository.findAverageScoreByMaterial(m);
        Integer count = ratingRepository.countByMaterial(m);

        return StudyMaterialDTO.builder()
                .id(m.getId())
                .title(m.getTitle())
                .description(m.getDescription())
                .fileName(m.getFileName())
                .fileType(m.getFileType())
                .fileSize(m.getFileSize())
                .category(m.getCategory())
                .status(m.getStatus())
                .subject(m.getSubject())
                .department(m.getDepartment())
                .tags(splitTags(m.getTags()))
                .semester(m.getSemester())
                .downloadCount(m.getDownloadCount())
                .uploadedAt(m.getUploadedAt())
                .uploaderName(m.getUploader().getName())
                .uploaderId(m.getUploader().getId())
                .uploaderCollege(m.getUploader().getCollege())
                .averageRating(avg != null ? Math.round(avg * 10.0) / 10.0 : null)
                .ratingCount(count != null ? count : 0)
                .aiSummary(m.getAiSummary())
                .aiSummaryGeneratedAt(m.getAiSummaryGeneratedAt())
                .build();
    }
}
