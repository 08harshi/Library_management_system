package com.library.backend.service;

import com.library.backend.model.Notification;
import com.library.backend.model.User;
import com.library.backend.repository.NotificationRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class NotificationService {

    @Autowired
    private NotificationRepo notificationRepo;

    @Autowired
    private com.library.backend.repository.UserRepo userRepo;

    public void createNotification(User user, String message, String type, String status) {
        Notification notification = new Notification();
        notification.setUser(user);
        notification.setMessage(message);
        notification.setType(type);
        notification.setStatus(status);
        notification.setRead(false);
        notificationRepo.save(notification);
    }

    public void createNotificationForAdmins(String message, String type) {
        List<User> admins = userRepo.findByRole(com.library.backend.model.UserRole.ADMIN);
        for (User admin : admins) {
            createNotification(admin, message, type, "PENDING");
        }
    }

    public List<Notification> getNotificationsForUser(User user) {
        return notificationRepo.findByUserOrderByCreatedAtDesc(user);
    }

    public void markAsRead(Long id) {
        notificationRepo.findById(id).ifPresent(n -> {
            n.setRead(true);
            notificationRepo.save(n);
        });
    }

    public long getUnreadCount(User user) {
        return notificationRepo.countByUserAndIsRead(user, false);
    }

    @org.springframework.transaction.annotation.Transactional
    public void clearAdminNotifications() {
        List<User> admins = userRepo.findByRole(com.library.backend.model.UserRole.ADMIN);
        for (User admin : admins) {
            notificationRepo.deleteAllByUser(admin);
        }
    }

    @org.springframework.transaction.annotation.Transactional
    public void clearUserNotifications(Long userId) {
        userRepo.findById(userId).ifPresent(user -> notificationRepo.deleteAllByUser(user));
    }
}
