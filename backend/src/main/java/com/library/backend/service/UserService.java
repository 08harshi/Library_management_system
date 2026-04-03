package com.library.backend.service;

import com.library.backend.exception.BadRequestException;
import com.library.backend.exception.ResourceNotFoundException;
import com.library.backend.model.User;
import com.library.backend.model.Department;
import com.library.backend.repository.UserRepo;
import org.springframework.stereotype.Service;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
public class UserService {

    private static final Logger logger = LoggerFactory.getLogger(UserService.class);
    
    private final UserRepo userRepo;
    private final com.library.backend.repository.TransactionRepo transactionRepo;
    private final com.library.backend.repository.BorrowRequestRepo borrowRequestRepo;
    private final com.library.backend.repository.ReturnRequestRepo returnRequestRepo;
    private final com.library.backend.repository.NotificationRepo notificationRepo;
    private final com.library.backend.repository.PasswordResetTokenRepo passwordResetTokenRepo;
    private final jakarta.persistence.EntityManager entityManager;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepo userRepo, com.library.backend.repository.TransactionRepo transactionRepo, 
                       com.library.backend.repository.BorrowRequestRepo borrowRequestRepo, 
                       com.library.backend.repository.ReturnRequestRepo returnRequestRepo,
                       com.library.backend.repository.NotificationRepo notificationRepo,
                       com.library.backend.repository.PasswordResetTokenRepo passwordResetTokenRepo,
                       jakarta.persistence.EntityManager entityManager,
                       PasswordEncoder passwordEncoder) {
        this.userRepo = userRepo;
        this.transactionRepo = transactionRepo;
        this.borrowRequestRepo = borrowRequestRepo;
        this.returnRequestRepo = returnRequestRepo;
        this.notificationRepo = notificationRepo;
        this.passwordResetTokenRepo = passwordResetTokenRepo;
        this.entityManager = entityManager;
        this.passwordEncoder = passwordEncoder;
    }

    public List<User> getAllUsers() {
        return userRepo.findAll();
    }

    public User getUserById(Long id) {
        return userRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
    }

    public User getUserByEmail(String email) {
        return userRepo.findByEmail(email).orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));
    }

    public User addUser(User user) {
        if (userRepo.existsByEmail(user.getEmail())) {
            throw new BadRequestException("User with this email already exists.");
        }
        user.setUserId("USR-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase());
        return userRepo.save(user);
    }

    public User updateUser(Long id, User userDetails) {
        User user = getUserById(id);
        
        if (!user.getEmail().equals(userDetails.getEmail()) && userRepo.existsByEmail(userDetails.getEmail())) {
            throw new BadRequestException("Email is already taken.");
        }
        
        user.setName(userDetails.getName());
        user.setEmail(userDetails.getEmail());
        user.setDepartment(userDetails.getDepartment());
        
        return userRepo.save(user);
    }

    @org.springframework.transaction.annotation.Transactional
    public void deleteUser(Long id) {
        User user = getUserById(id);
        
        if (com.library.backend.model.UserRole.ADMIN.equals(user.getRole())) {
            throw new BadRequestException("Admin users cannot be deleted");
        }
        
        long activeTransactions = transactionRepo.countByUserAndStatus(user, com.library.backend.model.Transaction.TransactionStatus.ISSUED);
        if (activeTransactions > 0) {
            throw new BadRequestException("User has borrowed books");
        }
        
        // Delete from reservations (dead table with hanging FK)
        entityManager.createNativeQuery("DELETE FROM reservations WHERE user_id = :userId")
                .setParameter("userId", user.getId())
                .executeUpdate();
        
        notificationRepo.deleteAllByUser(user);
        passwordResetTokenRepo.deleteByUser(user);
        borrowRequestRepo.deleteAllByUser(user);
        returnRequestRepo.deleteAllByUser(user);
        transactionRepo.deleteAllByUser(user);
        
        userRepo.delete(user);
    }

    public void changePassword(Long userId, String oldPassword, String newPassword) {
        User user = getUserById(userId);
        
        if (!passwordEncoder.matches(oldPassword, user.getPassword())) {
            throw new BadRequestException("Current password is incorrect");
        }
        
        if (oldPassword.equals(newPassword)) {
            throw new BadRequestException("New password must be different from current password");
        }

        // Validate new password rules
        if (!newPassword.matches("^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).{6,}$")) {
            throw new BadRequestException("New password must be at least 6 characters and contain one uppercase, one lowercase and one digit");
        }
        
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepo.save(user);
        logger.info("Password changed for user: " + user.getEmail());
    }

    public User updateUserProfile(Long userId, String name, String email, String phone, String department, MultipartFile file) throws Exception {
        User user = getUserById(userId);

        // Name Validation
        if (name == null || !name.matches("^[A-Za-z ]{3,30}$")) {
            throw new BadRequestException("Name must be 3-30 letters only");
        }
        
        // Email Validation
        if (email == null || !email.matches("^[\\w!#$%&'*+/=?`{|}~^-]+(?:\\.[\\w!#$%&'*+/=?`{|}~^-]+)*@(?:[a-zA-Z0-9-]+\\.)+[a-zA-Z]{2,6}$")) {
            throw new BadRequestException("Invalid email format");
        }

        // Phone Validation
        if (phone != null && !phone.isEmpty() && !phone.matches("^[0-9]{10}$")) {
            throw new BadRequestException("Phone must be 10 digits");
        }

        // Check if email is already taken by another user
        if (!user.getEmail().equals(email) && userRepo.existsByEmail(email)) {
            throw new BadRequestException("Email is already taken");
        }
        
        user.setName(name);
        user.setEmail(email);
        
        if (phone != null) {
            if (phone.trim().isEmpty()) {
                user.setPhone(null);
            } else {
                user.setPhone(phone);
            }
        }
        
        if (department != null) {
            if (department.trim().isEmpty()) {
                user.setDepartment(null);
            } else {
                try {
                    user.setDepartment(Department.valueOf(department.toUpperCase()));
                } catch (IllegalArgumentException e) {
                    throw new BadRequestException("Invalid department: " + department);
                }
            }
        }
        
        if (file != null && !file.isEmpty()) {
            user.setProfileImage(file.getBytes());
        }
        
        return userRepo.save(user);
    }

    public String saveProfileImage(MultipartFile file) throws Exception {
        return null; // Deprecated
    }
}
