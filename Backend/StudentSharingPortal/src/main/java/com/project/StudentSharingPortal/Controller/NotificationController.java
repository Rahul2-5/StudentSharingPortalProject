package com.project.StudentSharingPortal.Controller;

import com.project.StudentSharingPortal.DTO.NotificationDTO;
import com.project.StudentSharingPortal.Services.LiveNotifications;
import com.project.StudentSharingPortal.Services.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

/** The signed-in user's own notifications (requires auth) */
@RestController
@RequestMapping("/api/notifications")
@CrossOrigin
public class NotificationController {

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private LiveNotifications liveNotifications;

    /** The latest 100, newest first */
    @GetMapping
    public ResponseEntity<List<NotificationDTO>> getLatest(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(notificationService.getLatest(userDetails.getUsername()));
    }

    /** Stays open and says "changed" whenever the list above has changed */
    @GetMapping(value = "/live", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter live(@AuthenticationPrincipal UserDetails userDetails) {
        return liveNotifications.connect(userDetails.getUsername());
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<Void> markRead(@PathVariable Long id, @AuthenticationPrincipal UserDetails userDetails) {
        notificationService.markRead(id, userDetails.getUsername());
        return ResponseEntity.noContent().build();
    }

    /** Marks everything up to this notification as read */
    @PutMapping("/read")
    public ResponseEntity<Void> markReadUpTo(@RequestParam("upTo") Long lastId,
                                             @AuthenticationPrincipal UserDetails userDetails) {
        notificationService.markReadUpTo(lastId, userDetails.getUsername());
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id, @AuthenticationPrincipal UserDetails userDetails) {
        notificationService.delete(id, userDetails.getUsername());
        return ResponseEntity.noContent().build();
    }

    /** It may also go away in the moment it is read or deleted, because an admin has decided. */
    @ExceptionHandler({NoSuchElementException.class, OptimisticLockingFailureException.class})
    public ResponseEntity<Map<String, String>> notFound() {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Notification not found"));
    }

    /** The browser left while it was being told something, so there is nobody to answer. */
    @ExceptionHandler(IOException.class)
    public void browserLeft() {}
}
