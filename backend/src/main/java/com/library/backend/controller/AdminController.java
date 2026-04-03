package com.library.backend.controller;

import com.library.backend.repository.BookRepo;
import com.library.backend.repository.TransactionRepo;
import com.library.backend.repository.UserRepo;
import com.library.backend.service.AuthService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5175"})
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final TransactionRepo transactionRepo;
    private final UserRepo userRepo;
    private final BookRepo bookRepo;
    private final com.library.backend.service.BookService bookService;
    private final AuthService authService;
    private final jakarta.persistence.EntityManager entityManager;

    public AdminController(TransactionRepo transactionRepo, UserRepo userRepo, BookRepo bookRepo, AuthService authService, jakarta.persistence.EntityManager entityManager, com.library.backend.service.BookService bookService) {
        this.transactionRepo = transactionRepo;
        this.userRepo = userRepo;
        this.bookRepo = bookRepo;
        this.authService = authService;
        this.entityManager = entityManager;
        this.bookService = bookService;
    }

    @DeleteMapping("/clear-books")
    @org.springframework.transaction.annotation.Transactional
    public ResponseEntity<String> clearBooks() {
        bookService.clearAllBooks();
        return ResponseEntity.ok("All books and related records cleared successfully.");
    }

    @DeleteMapping("/reset")
    public ResponseEntity<String> resetDatabase() {
        transactionRepo.deleteAll();
        userRepo.deleteAll();
        bookRepo.deleteAll();
        authService.init();
        return ResponseEntity.ok("Database reset successfully.");
    }

    @PostMapping("/reset-system")
    @org.springframework.transaction.annotation.Transactional
    public ResponseEntity<String> systemReset() {
        entityManager.createNativeQuery("SET FOREIGN_KEY_CHECKS = 0").executeUpdate();
        
        entityManager.createNativeQuery("DELETE FROM transactions").executeUpdate();
        entityManager.createNativeQuery("DELETE FROM borrow_requests").executeUpdate();
        entityManager.createNativeQuery("DELETE FROM return_requests").executeUpdate();
        entityManager.createNativeQuery("DELETE FROM notifications").executeUpdate();
        entityManager.createNativeQuery("DELETE FROM books").executeUpdate();
        entityManager.createNativeQuery("DELETE FROM users WHERE role != 'ADMIN'").executeUpdate();
        
        entityManager.createNativeQuery("ALTER TABLE books AUTO_INCREMENT = 1").executeUpdate();
        entityManager.createNativeQuery("ALTER TABLE users AUTO_INCREMENT = 1").executeUpdate();
        entityManager.createNativeQuery("ALTER TABLE transactions AUTO_INCREMENT = 1").executeUpdate();
        
        entityManager.createNativeQuery("SET FOREIGN_KEY_CHECKS = 1").executeUpdate();
        
        return ResponseEntity.ok("System reset successfully");
    }
}
