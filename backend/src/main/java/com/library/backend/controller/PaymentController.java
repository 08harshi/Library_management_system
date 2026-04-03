package com.library.backend.controller;

import com.library.backend.service.PaymentService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/payment")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5175"})
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PostMapping("/create-order/{transactionId}")
    public ResponseEntity<?> createOrder(@PathVariable("transactionId") Long transactionId, @RequestBody Map<String, Double> payload) {
        Double amount = payload.get("amount");
        if (amount == null || amount <= 0) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid amount"));
        }
        String orderResponse = paymentService.createOrder(transactionId, amount);
        return ResponseEntity.ok(orderResponse);
    }

    @PostMapping("/verify/{transactionId}")
    public ResponseEntity<?> verifyPayment(@PathVariable("transactionId") Long transactionId, @RequestBody Map<String, String> payload) {
        String razorpayOrderId = payload.get("razorpayOrderId");
        String razorpayPaymentId = payload.get("razorpayPaymentId");
        String razorpaySignature = payload.get("razorpaySignature");

        if (razorpayOrderId == null || razorpayPaymentId == null || razorpaySignature == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Missing payment verification parameters"));
        }

        paymentService.verifyPayment(transactionId, razorpayOrderId, razorpayPaymentId, razorpaySignature);
        return ResponseEntity.ok(Map.of("message", "Payment verified successfully", "status", "PAID"));
    }
}
