package com.library.backend.service;

import com.library.backend.dto.AuthRequest;
import com.library.backend.dto.AuthResponse;
import com.library.backend.dto.RegisterRequest;
import com.library.backend.exception.BadRequestException;
import com.library.backend.model.User;
import com.library.backend.model.UserRole;
import com.library.backend.repository.UserRepo;
import com.library.backend.repository.PasswordResetTokenRepo;
import com.library.backend.security.JwtUtil;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;

import jakarta.annotation.PostConstruct;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;
    private final UserRepo userRepo;
    private final PasswordResetTokenRepo tokenRepo;
    private final PasswordEncoder passwordEncoder;
    @Autowired
    private EmailService emailService;

    public AuthService(AuthenticationManager authenticationManager, JwtUtil jwtUtil, UserRepo userRepo, PasswordResetTokenRepo tokenRepo, PasswordEncoder passwordEncoder) {
        this.authenticationManager = authenticationManager;
        this.jwtUtil = jwtUtil;
        this.userRepo = userRepo;
        this.tokenRepo = tokenRepo;
        this.passwordEncoder = passwordEncoder;
    }

    @PostConstruct
    public void init() {
        if (userRepo.count() == 0) {
            User admin = new User();
            admin.setName("Default Admin");
            admin.setEmail("admin@library.com");
            admin.setPassword(passwordEncoder.encode("admin"));
            admin.setRole(UserRole.ADMIN);
            admin.setUserId("USR-ADMIN");
            userRepo.save(admin);
        }
    }

    public AuthResponse login(AuthRequest request) {
        User user = userRepo.findByEmail(request.getUsername())
                .orElseThrow(() -> new BadRequestException("Account does not exist"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new BadRequestException("Incorrect password");
        }

        if (request.getRole() != null && !user.getRole().name().equals(request.getRole())) {
            throw new BadRequestException("Invalid role selected");
        }

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
        );

        String jwt = jwtUtil.generateToken(request.getUsername());
        String base64Image = null;
        if (user.getProfileImage() != null) {
            base64Image = java.util.Base64.getEncoder().encodeToString(user.getProfileImage());
        }
        
        return new AuthResponse(jwt, request.getUsername(), user.getRole().name(), user.getName(), 
                                user.getEmail(), base64Image, user.getId());
    }

    public void register(RegisterRequest request) {
        if (request.getRole() == UserRole.ADMIN) {
            throw new BadRequestException("Admin registration is not allowed.");
        }

        if (userRepo.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email index already occupied.");
        }

        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(request.getRole());
        user.setDepartment(request.getDepartment());
        
        // Generate random userId
        user.setUserId("USR-" + java.util.UUID.randomUUID().toString().substring(0, 6).toUpperCase());
        
        if (request.getRole() == UserRole.ADMIN) {
            user.setEmployeeId(request.getEmployeeId());
        }

        userRepo.save(user);
    }

    public String forgotPassword(String email) {
        User user = userRepo.findByEmail(email)
                .orElseThrow(() -> new BadRequestException("User not found with email: " + email));

        // Delete any existing token for this user
        tokenRepo.findByUser(user).ifPresent(tokenRepo::delete);

        com.library.backend.model.PasswordResetToken token = new com.library.backend.model.PasswordResetToken();
        token.setUser(user);
        token.setToken(java.util.UUID.randomUUID().toString());
        token.setExpiryDate(java.time.LocalDateTime.now().plusMinutes(15));
        
        tokenRepo.save(token);
        
        // Send email with reset link
        try {
            String resetLink = "http://localhost:5173/reset-password?token=" + token.getToken();
            emailService.sendResetPasswordEmail(email, resetLink);
        } catch (Exception e) {
            // Log error but don't throw - allow process to continue
            System.err.println("Failed to send password reset email: " + e.getMessage());
        }
        
        return token.getToken();
    }

    @org.springframework.transaction.annotation.Transactional
    public void resetPassword(String token, String newPassword) {
        com.library.backend.model.PasswordResetToken tokenObj = tokenRepo.findByToken(token)
                .orElseThrow(() -> new BadRequestException("Invalid or expired token."));

        if (tokenObj.isExpired()) {
            tokenRepo.delete(tokenObj);
            throw new BadRequestException("Token has expired.");
        }

        User user = tokenObj.getUser();
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepo.save(user);

        tokenRepo.delete(tokenObj);
    }
}
