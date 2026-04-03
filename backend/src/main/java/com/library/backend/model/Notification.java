package com.library.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Data
@NoArgsConstructor
@Table(name = "notifications")
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false, length = 500)
    private String message;

    @Column(name = "type", nullable = false)
    private String type; // BORROW or RETURN

    @Column(name = "status")
    private String status; // PENDING, APPROVED, REJECTED

    @Column(name = "is_read", nullable = false)
    @com.fasterxml.jackson.annotation.JsonProperty("is_read")
    private boolean isRead = false;

    @Column(name = "created_at", nullable = false)
    @com.fasterxml.jackson.annotation.JsonProperty("created_at")
    private LocalDateTime createdAt = LocalDateTime.now();
}
