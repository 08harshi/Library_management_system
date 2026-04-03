package com.library.backend.controller;

import com.library.backend.model.Notification;
import com.library.backend.model.User;
import com.library.backend.service.NotificationService;
import com.library.backend.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = "http://localhost:5173")
public class NotificationController {

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private UserService userService;

    @GetMapping
    public ResponseEntity<List<Notification>> getNotifications(Principal principal) {
        User user = userService.getUserByEmail(principal.getName());
        return ResponseEntity.ok(notificationService.getNotificationsForUser(user));
    }

    @GetMapping("/unread-count")
    public ResponseEntity<Long> getUnreadCount(Principal principal) {
        User user = userService.getUserByEmail(principal.getName());
        return ResponseEntity.ok(notificationService.getUnreadCount(user));
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<String> markAsRead(@PathVariable("id") Long id) {
        notificationService.markAsRead(id);
        return ResponseEntity.ok("Notification marked as read");
    }

    @DeleteMapping("/admin/clear")
    @org.springframework.security.access.prepost.PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> clearAdminNotifications() {
        notificationService.clearAdminNotifications();
        return ResponseEntity.ok("All admin notifications cleared");
    }

    @DeleteMapping("/user/{userId}/clear")
    public ResponseEntity<String> clearUserNotifications(@PathVariable("userId") Long userId, Principal principal) {
        // Find user by principal to ensure they can only clear their own notifications if not using admin privileges
        User user = userService.getUserByEmail(principal.getName());
        Long targetId = (userId == 0) ? user.getId() : userId;
        
        if (!user.getId().equals(targetId) && !user.getRole().name().equals("ADMIN")) {
            return ResponseEntity.status(org.springframework.http.HttpStatus.FORBIDDEN).body("Not authorized to clear these notifications");
        }
        notificationService.clearUserNotifications(targetId);
        return ResponseEntity.ok("All user notifications cleared");
    }
}
