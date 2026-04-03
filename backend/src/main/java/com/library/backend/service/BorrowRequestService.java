package com.library.backend.service;

import com.library.backend.exception.BadRequestException;
import com.library.backend.model.*;
import com.library.backend.repository.BorrowRequestRepo;
import com.library.backend.repository.BookRepo;
import com.library.backend.repository.TransactionRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class BorrowRequestService {

    @Autowired private BorrowRequestRepo borrowRequestRepo;
    @Autowired private BookRepo bookRepo;
    @Autowired private TransactionRepo transactionRepo;
    @Autowired private EmailService emailService;
    @Autowired private NotificationService notificationService;

    public BorrowRequest createRequest(User user, Long bookId) {
        Book book = bookRepo.findById(bookId)
                .orElseThrow(() -> new BadRequestException("Book not found"));
        if (book.getAvailable() <= 0) throw new BadRequestException("Book not available");

        // Check borrow limit BEFORE creating request
        long activeBorrows = transactionRepo.countByUserAndStatus(user, Transaction.TransactionStatus.ISSUED);
        if (activeBorrows >= 3) {
            throw new BadRequestException("You have reached the maximum borrow limit of 3 books");
        }

        BorrowRequest req = new BorrowRequest();
        req.setUser(user);
        req.setBook(book);
        
        BorrowRequest savedReq = borrowRequestRepo.save(req);
        notificationService.createNotificationForAdmins("New borrow request from " + user.getName(), "BORROW");
        return savedReq;
    }

    public List<BorrowRequest> getPendingRequests() {
        return borrowRequestRepo.findByStatus(BorrowRequest.RequestStatus.PENDING);
    }

    public List<BorrowRequest> getUserRequests(User user) {
        return borrowRequestRepo.findByUserOrderByRequestDateDesc(user);
    }

    @Transactional
    public void approveRequest(Long requestId) {
        BorrowRequest req = borrowRequestRepo.findById(requestId)
                .orElseThrow(() -> new BadRequestException("Request not found"));
        if (req.getStatus() != BorrowRequest.RequestStatus.PENDING)
            throw new BadRequestException("Request already processed");

        User user = req.getUser();
        Book book = req.getBook();

        // Check active transactions
        List<Transaction> activeTransactions = transactionRepo.findByUserAndStatus(user, Transaction.TransactionStatus.ISSUED);
        if (activeTransactions.size() >= 3) {
            throw new BadRequestException("User reached borrow limit.");
        }

        // Check overdue
        for (Transaction t : activeTransactions) {
            if (t.getDueDate().isBefore(LocalDate.now())) {
                throw new BadRequestException("User has overdue books.");
            }
        }

        req.setStatus(BorrowRequest.RequestStatus.APPROVED);
        borrowRequestRepo.save(req);

        // Create transaction (issue the book)
        LocalDate dueDate = LocalDate.now().plusDays(30);

        Transaction tx = new Transaction();
        tx.setUser(user);
        tx.setBook(book);
        tx.setIssueDate(LocalDate.now());
        tx.setDueDate(dueDate);
        tx.setStatus(Transaction.TransactionStatus.ISSUED);
        tx.setPaymentStatus(Transaction.PaymentStatus.UNPAID);
        book.setAvailable(book.getAvailable() - 1);
        bookRepo.save(book);
        transactionRepo.save(tx);

        // Save notification
        notificationService.createNotification(user,
                "Your request for \"" + book.getTitle() + "\" has been APPROVED.", "BORROW", "APPROVED");

        // Send email (wrapped in try-catch so it doesn't break the flow)
        try {
            emailService.sendApprovalEmail(user.getEmail(), book.getTitle(), dueDate);
        } catch (Exception ignored) {}
    }

    @Transactional
    public void rejectRequest(Long requestId) {
        BorrowRequest req = borrowRequestRepo.findById(requestId)
                .orElseThrow(() -> new BadRequestException("Request not found"));
        if (req.getStatus() != BorrowRequest.RequestStatus.PENDING)
            throw new BadRequestException("Request already processed");

        req.setStatus(BorrowRequest.RequestStatus.REJECTED);
        borrowRequestRepo.save(req);

        User user = req.getUser();
        Book book = req.getBook();

        notificationService.createNotification(user,
                "Your request for \"" + book.getTitle() + "\" has been REJECTED.", "BORROW", "REJECTED");

        try {
            emailService.sendRejectionEmail(user.getEmail(), book.getTitle());
        } catch (Exception ignored) {}
    }

    public long getBorrowCount(User user) {
        return transactionRepo.countByUserAndStatus(user, Transaction.TransactionStatus.ISSUED);
    }
}
