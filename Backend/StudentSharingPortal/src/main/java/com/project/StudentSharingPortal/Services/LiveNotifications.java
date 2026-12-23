package com.project.StudentSharingPortal.Services;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * The open lines to the browsers. They only say that something changed, and the browser then loads its
 * list. They are kept in memory, so this works as long as the site runs on one server.
 */
@Component
public class LiveNotifications {

    /** The browser connects again after this, so a login that has run out doesn't stay connected. */
    private static final long MAX_AGE = 30 * 60 * 1000L;

    /** Somebody's notifications changed. */
    public record Changed(String email) {}

    /** Every open line with the e-mail of its user, who may have several devices. */
    private final Map<SseEmitter, String> lines = new ConcurrentHashMap<>();

    /** Says "changed" right away, because something may have happened since the browser loaded its list. */
    public SseEmitter connect(String email) {
        SseEmitter line = new SseEmitter(MAX_AGE);
        line.onCompletion(() -> lines.remove(line));
        line.onTimeout(line::complete);
        lines.put(line, email);
        sayChanged(line);
        return line;
    }

    /** Only once the change is saved, so the browser finds it. */
    @TransactionalEventListener
    public void changed(Changed change) {
        lines.forEach((line, email) -> {
            if (email.equals(change.email())) {
                sayChanged(line);
            }
        });
    }

    /** Keeps the lines open, finds the ones that are gone, and shows the browsers that theirs still works. */
    @Scheduled(fixedRate = 25_000)
    public void keepAlive() {
        lines.keySet().forEach(line -> send(line, SseEmitter.event().comment("still here")));
    }

    private void sayChanged(SseEmitter line) {
        send(line, SseEmitter.event().name("changed").data(""));
    }

    private void send(SseEmitter line, SseEmitter.SseEventBuilder message) {
        try {
            line.send(message);
        } catch (IOException | IllegalStateException e) {
            // The browser is gone. Tomcat notices that as well and ends the request, so don't complete it here.
            lines.remove(line);
        }
    }
}
