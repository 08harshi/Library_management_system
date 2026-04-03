package com.library.backend.controller;

import com.library.backend.model.BorrowRequest;
import com.library.backend.model.User;
import com.library.backend.service.BorrowRequestService;
import com.library.backend.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.security.Principal;
import java.util.List;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/borrow-requests")
@CrossOrigin(origins = "http://localhost:5173")
public class BorrowRequestController {

    @Autowired private BorrowRequestService borrowRequestService;
    @Autowired private UserService userService;

    @PostMapping
    public ResponseEntity<BorrowRequest> createRequest(
            @RequestParam("bookId") Long bookId, Principal principal) {
        User user = userService.getUserByEmail(principal.getName());
        return ResponseEntity.ok(borrowRequestService.createRequest(user, bookId));
    }

    @GetMapping("/pending")
    public ResponseEntity<List<BorrowRequest>> getPending() {
        return ResponseEntity.ok(borrowRequestService.getPendingRequests());
    }

    @GetMapping("/my")
    public ResponseEntity<List<BorrowRequest>> getMyRequests(Principal principal) {
        User user = userService.getUserByEmail(principal.getName());
        return ResponseEntity.ok(borrowRequestService.getUserRequests(user));
    }

    @PostMapping("/{id}/approve")
    public ResponseEntity<String> approve(@PathVariable("id") Long id) {
        borrowRequestService.approveRequest(id);
        return ResponseEntity.ok("Request approved");
    }

    @PostMapping("/{id}/reject")
    public ResponseEntity<String> reject(@PathVariable("id") Long id) {
        borrowRequestService.rejectRequest(id);
        return ResponseEntity.ok("Request rejected");
    }

    @GetMapping("/count")
    public ResponseEntity<Map<String, Object>> getBorrowCount(Principal principal) {
        User user = userService.getUserByEmail(principal.getName());
        long count = borrowRequestService.getBorrowCount(user);
        Map<String, Object> response = new HashMap<>();
        response.put("borrowCount", count);
        response.put("maxLimit", 3);
        response.put("canBorrow", count < 3);
        return ResponseEntity.ok(response);
    }
}
