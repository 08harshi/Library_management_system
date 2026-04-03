package com.library.backend.controller;

import com.library.backend.model.ReturnRequest;
import com.library.backend.model.User;
import com.library.backend.service.ReturnRequestService;
import com.library.backend.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/return-requests")
@CrossOrigin(origins = "*")
public class ReturnRequestController {

    private final ReturnRequestService returnRequestService;
    private final UserService userService;

    public ReturnRequestController(ReturnRequestService returnRequestService, UserService userService) {
        this.returnRequestService = returnRequestService;
        this.userService = userService;
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<ReturnRequest>> getAllRequests() {
        return ResponseEntity.ok(returnRequestService.getAllRequests());
    }

    @GetMapping("/my-requests")
    public ResponseEntity<List<ReturnRequest>> getMyRequests(Principal principal) {
        User user = userService.getUserByEmail(principal.getName());
        return ResponseEntity.ok(returnRequestService.getMyRequests(user));
    }

    @PostMapping
    public ResponseEntity<?> createRequest(@RequestBody Map<String, Long> body, Principal principal) {
        try {
            Long transactionId = body.get("transactionId");
            if (transactionId == null) {
                return ResponseEntity.badRequest().body("transactionId is required");
            }
            User user = userService.getUserByEmail(principal.getName());
            returnRequestService.createRequest(user, transactionId);
            return ResponseEntity.ok(Map.of("message", "Return request created successfully", "transactionId", transactionId));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of("error", e.getMessage() != null ? e.getMessage() : "Internal server error"));
        }
    }

    @PutMapping("/approve/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> approveRequest(@PathVariable("id") Long id) {
        try {
            returnRequestService.approveRequest(id);
            return ResponseEntity.ok(Map.of("message", "Return request approved"));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/reject/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> rejectRequest(@PathVariable("id") Long id) {
        try {
            returnRequestService.rejectRequest(id);
            return ResponseEntity.ok(Map.of("message", "Return request rejected"));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
        }
    }
}
