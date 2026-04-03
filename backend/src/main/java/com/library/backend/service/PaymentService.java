package com.library.backend.service;

import com.library.backend.exception.BadRequestException;
import com.library.backend.model.Transaction;
import com.library.backend.repository.TransactionRepo;
import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.Utils;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class PaymentService {

    @Value("${razorpay.key.id}")
    private String razorpayId;

    @Value("${razorpay.key.secret}")
    private String razorpaySecret;

    private final TransactionRepo transactionRepo;

    public PaymentService(TransactionRepo transactionRepo) {
        this.transactionRepo = transactionRepo;
    }

    public String createOrder(Long transactionId, Double amount) {
        Transaction transaction = transactionRepo.findById(transactionId)
                .orElseThrow(() -> new BadRequestException("Transaction not found."));

        if (transaction.getPaymentStatus() == Transaction.PaymentStatus.PAID) {
            throw new BadRequestException("Fine is already paid.");
        }

        try {
            RazorpayClient razorpay = new RazorpayClient(razorpayId, razorpaySecret);

            JSONObject orderRequest = new JSONObject();
            orderRequest.put("amount", (int)(amount * 100)); // amount in paise
            orderRequest.put("currency", "INR");
            orderRequest.put("receipt", "txn_" + transactionId);

            Order order = razorpay.orders.create(orderRequest);
            return order.toString();
        } catch (Exception e) {
            throw new BadRequestException("Error creating Razorpay order: " + e.getMessage());
        }
    }

    public void verifyPayment(Long transactionId, String razorpayOrderId, String razorpayPaymentId, String razorpaySignature) {
        Transaction transaction = transactionRepo.findById(transactionId)
                .orElseThrow(() -> new BadRequestException("Transaction not found."));

        if (transaction.getPaymentStatus() == Transaction.PaymentStatus.PAID) {
            throw new BadRequestException("Fine is already paid.");
        }

        try {
            JSONObject options = new JSONObject();
            options.put("razorpay_order_id", razorpayOrderId);
            options.put("razorpay_payment_id", razorpayPaymentId);
            options.put("razorpay_signature", razorpaySignature);

            boolean isValid = Utils.verifyPaymentSignature(options, razorpaySecret);

            if (isValid) {
                transaction.setPaymentStatus(Transaction.PaymentStatus.PAID);
                transaction.setPaymentMethod("UPI");
                transaction.setPaymentId(razorpayPaymentId);
                transaction.setPaymentDate(LocalDateTime.now());
                transactionRepo.save(transaction);
            } else {
                throw new BadRequestException("Payment verification failed. Invalid signature.");
            }
        } catch (Exception e) {
            throw new BadRequestException("Error verifying payment: " + e.getMessage());
        }
    }
}
