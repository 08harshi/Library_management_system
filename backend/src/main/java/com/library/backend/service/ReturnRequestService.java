package com.library.backend.service;

import com.library.backend.exception.BadRequestException;
import com.library.backend.exception.ResourceNotFoundException;
import com.library.backend.model.ReturnRequest;
import com.library.backend.model.Book;
import com.library.backend.model.Transaction;
import com.library.backend.model.User;
import com.library.backend.repository.ReturnRequestRepo;
import com.library.backend.repository.TransactionRepo;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class ReturnRequestService {

    private final ReturnRequestRepo returnRequestRepo;
    private final TransactionRepo transactionRepo;
    private final BookService bookService;
    private final NotificationService notificationService;

    public ReturnRequestService(ReturnRequestRepo returnRequestRepo, TransactionRepo transactionRepo, BookService bookService, NotificationService notificationService) {
        this.returnRequestRepo = returnRequestRepo;
        this.transactionRepo = transactionRepo;
        this.bookService = bookService;
        this.notificationService = notificationService;
    }

    public List<ReturnRequest> getAllRequests() {
        return returnRequestRepo.findAll();
    }

    public List<ReturnRequest> getMyRequests(User user) {
        return returnRequestRepo.findByUserId(user.getId());
    }

    @Transactional
    public ReturnRequest createRequest(User user, Long transactionId) {
        Transaction transaction = transactionRepo.findById(transactionId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));

        if (!transaction.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("Unauthorized to request return for this transaction.");
        }

        if (transaction.getStatus() != Transaction.TransactionStatus.ISSUED) {
            throw new BadRequestException("Only issued books can be returned.");
        }

        if (returnRequestRepo.existsByTransactionAndStatus(transaction, ReturnRequest.RequestStatus.PENDING)) {
            throw new BadRequestException("Return request already sent and is pending.");
        }

        if (transaction.getFine() != null && transaction.getFine() > 0 && transaction.getPaymentStatus() != Transaction.PaymentStatus.PAID) {
            throw new BadRequestException("Fine must be paid before return request.");
        }

        if (transaction.getUser() == null) {
            throw new BadRequestException("Transaction has no associated user.");
        }
        if (transaction.getBook() == null) {
            throw new BadRequestException("Transaction has no associated book.");
        }

        ReturnRequest request = new ReturnRequest();
        request.setUser(user);
        request.setBook(transaction.getBook());
        request.setTransaction(transaction);
        request.setRequestDate(LocalDate.now());
        request.setStatus(ReturnRequest.RequestStatus.PENDING);

        ReturnRequest savedReq = returnRequestRepo.save(request);
        notificationService.createNotificationForAdmins("Return request pending for " + transaction.getBook().getTitle() + " by " + user.getName(), "RETURN");
        return savedReq;
    }

    @Transactional
    public ReturnRequest approveRequest(Long requestId) {
        ReturnRequest request = returnRequestRepo.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Return request not found"));

        if (request.getStatus() != ReturnRequest.RequestStatus.PENDING) {
            throw new BadRequestException("Request is already " + request.getStatus());
        }

        Transaction transaction = request.getTransaction();
        if (transaction.getFine() != null && transaction.getFine() > 0 && transaction.getPaymentStatus() != Transaction.PaymentStatus.PAID) {
            throw new BadRequestException("Fine must be paid before return approval.");
        }

        transaction.setStatus(Transaction.TransactionStatus.RETURNED);
        transaction.setReturnDate(LocalDate.now());
        transactionRepo.save(transaction);

        Book book = transaction.getBook();
        book.setAvailable(book.getAvailable() + 1);
        bookService.saveBook(book);

        request.setStatus(ReturnRequest.RequestStatus.APPROVED);
        ReturnRequest savedReq = returnRequestRepo.save(request);
        notificationService.createNotification(request.getUser(), "Your request for \"" + book.getTitle() + "\" has been APPROVED.", "RETURN", "APPROVED");
        return savedReq;
    }

    @Transactional
    public ReturnRequest rejectRequest(Long requestId) {
        ReturnRequest request = returnRequestRepo.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Return request not found"));

        if (request.getStatus() != ReturnRequest.RequestStatus.PENDING) {
            throw new BadRequestException("Request is already " + request.getStatus());
        }

        request.setStatus(ReturnRequest.RequestStatus.REJECTED);
        ReturnRequest savedReq = returnRequestRepo.save(request);
        notificationService.createNotification(request.getUser(), "Your request for \"" + request.getBook().getTitle() + "\" has been REJECTED.", "RETURN", "REJECTED");
        return savedReq;
    }
}
