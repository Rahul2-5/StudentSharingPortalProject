package com.project.StudentSharingPortal.Controller;

import com.project.StudentSharingPortal.DTO.StudyMaterialDTO;
import com.project.StudentSharingPortal.Entity.StudyMaterial;
import com.project.StudentSharingPortal.Services.AiSummaryService;
import com.project.StudentSharingPortal.Services.StudyMaterialService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.MalformedURLException;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api/materials")
@CrossOrigin
public class StudyMaterialController {

    @Autowired
    private StudyMaterialService studyMaterialService;

    @Autowired
    private AiSummaryService aiSummaryService;

    /** Null for a visitor who isn't logged in. */
    private static String emailOf(UserDetails userDetails) {
        return userDetails == null ? null : userDetails.getUsername();
    }

    /** Upload a new study material (requires auth) */
    @PostMapping("/upload")
    public ResponseEntity<?> upload(
            @RequestParam("file") MultipartFile file,
            @RequestParam("title") String title,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam("category") StudyMaterial.Category category,
            @RequestParam(value = "subject", required = false) String subject,
            @RequestParam(value = "department", required = false) String department,
            @RequestParam(value = "semester", required = false) Integer semester,
            @RequestParam(value = "tags", required = false) List<String> tags,
            @AuthenticationPrincipal UserDetails userDetails) throws IOException {

        try {
            StudyMaterialDTO dto = studyMaterialService.upload(
                    file, title, description, category, subject, department, semester, tags, userDetails.getUsername());
            return ResponseEntity.ok(dto);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /** Get all materials or search with filters (public) */
    @GetMapping
    public ResponseEntity<List<StudyMaterialDTO>> getAll(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Integer semester,
            @RequestParam(required = false) StudyMaterial.Category category) {

        if (keyword != null || semester != null || category != null) {
            return ResponseEntity.ok(studyMaterialService.search(keyword, semester, category));
        }
        return ResponseEntity.ok(studyMaterialService.getAll());
    }

    /** Get single material details (public once approved) */
    @GetMapping("/{id}")
    public ResponseEntity<?> getById(@PathVariable Long id,
                                     @AuthenticationPrincipal UserDetails userDetails) {
        try {
            return ResponseEntity.ok(studyMaterialService.getById(id, emailOf(userDetails)));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    /** Download file (public once approved) */
    @GetMapping("/download/{id}")
    public ResponseEntity<Resource> download(@PathVariable Long id,
                                             @AuthenticationPrincipal UserDetails userDetails) throws MalformedURLException {
        Resource resource;
        try {
            resource = studyMaterialService.download(id, emailOf(userDetails));
        } catch (NoSuchElementException e) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"" + resource.getFilename() + "\"")
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(resource);
    }

    /** Stream file inline for preview (public once approved). Does NOT count as a download. */
    @GetMapping("/preview/{id}")
    public ResponseEntity<Resource> preview(@PathVariable Long id,
                                            @AuthenticationPrincipal UserDetails userDetails) throws MalformedURLException {
        Resource resource;
        try {
            resource = studyMaterialService.preview(id, emailOf(userDetails));
        } catch (NoSuchElementException e) {
            return ResponseEntity.notFound().build();
        }
        String contentType = studyMaterialService.getContentType(id);
        if (contentType == null || contentType.isBlank()) {
            contentType = MediaType.APPLICATION_OCTET_STREAM_VALUE;
        }
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "inline; filename=\"" + resource.getFilename() + "\"")
                .contentType(MediaType.parseMediaType(contentType))
                .body(resource);
    }

    /** Delete a material (auth + ownership) */
    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id,
                                    @AuthenticationPrincipal UserDetails userDetails) {
        try {
            studyMaterialService.delete(id, userDetails.getUsername());
            return ResponseEntity.ok(Map.of("message", "Material deleted successfully"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /** Get current user's uploads (requires auth) */
    @GetMapping("/my")
    public ResponseEntity<List<StudyMaterialDTO>> getMyUploads(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(studyMaterialService.getMyUploads(userDetails.getUsername()));
    }

    /** Rate a document (requires auth). One that isn't approved doesn't exist for other students. */
    @PostMapping("/{id}/rate")
    public ResponseEntity<?> rateMaterial(
            @PathVariable Long id,
            @RequestParam("score") int score,
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            StudyMaterialDTO dto = studyMaterialService.rateMaterial(id, userDetails.getUsername(), score);
            return ResponseEntity.ok(dto);
        } catch (NoSuchElementException e) {
            return ResponseEntity.notFound().build();
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    /** Get or generate an AI summary for an approved material (requires auth) */
    @PostMapping("/{id}/summarize")
    public ResponseEntity<?> summarize(
            @PathVariable Long id,
            @RequestParam(value = "regenerate", defaultValue = "false") boolean regenerate,
            @AuthenticationPrincipal UserDetails userDetails) {
        try {
            StudyMaterialDTO dto = aiSummaryService.getOrGenerateSummary(id, userDetails.getUsername(), regenerate);
            return ResponseEntity.ok(dto);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
