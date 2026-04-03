package com.library.backend.service;

import com.library.backend.dto.IssueRequest;
import com.library.backend.exception.BadRequestException;
import com.library.backend.exception.ResourceNotFoundException;
import com.library.backend.model.Book;
import com.library.backend.model.User;
import com.library.backend.model.Transaction;
import com.library.backend.repository.TransactionRepo;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class TransactionService {

    private final TransactionRepo transactionRepo;
    private final UserService userService;
    private final BookService bookService;

    public TransactionService(TransactionRepo transactionRepo, UserService userService, BookService bookService) {
        this.transactionRepo = transactionRepo;
        this.userService = userService;
        this.bookService = bookService;
    }

    @org.springframework.transaction.annotation.Transactional(readOnly = true)
    public List<Transaction> getAllTransactions() {
        return updateFines(transactionRepo.findAll());
    }

    @org.springframework.transaction.annotation.Transactional(readOnly = true)
    public Transaction getTransactionById(Long id) {
        Transaction t = transactionRepo.findById(id)
                .orElseThrow(() -> new com.library.backend.exception.ResourceNotFoundException("Transaction not found"));
        // update fine inline if needed
        if (t.getStatus() == Transaction.TransactionStatus.ISSUED) {
            java.time.LocalDate now = java.time.LocalDate.now();
            if (now.isAfter(t.getDueDate())) {
                long daysLate = java.time.temporal.ChronoUnit.DAYS.between(t.getDueDate(), now);
                double fine = daysLate * 10.0;
                if (t.getFine() == null || t.getFine() != fine) {
                    t.setFine(fine);
                    transactionRepo.save(t);
                }
            }
        }
        return t;
    }

    @org.springframework.transaction.annotation.Transactional(readOnly = true)
    public List<Transaction> getMyTransactions(String email) {
        User user = userService.getUserByEmail(email);
        return updateFines(transactionRepo.findByUser(user));
    }

    private List<Transaction> updateFines(List<Transaction> transactions) {
        LocalDate now = LocalDate.now();
        boolean updated = false;
        for (Transaction t : transactions) {
            if (t.getStatus() == Transaction.TransactionStatus.ISSUED && now.isAfter(t.getDueDate())) {
                long daysLate = ChronoUnit.DAYS.between(t.getDueDate(), now);
                double currentFine = daysLate * 10.0;
                if (t.getFine() == null || t.getFine() != currentFine) {
                    t.setFine(currentFine);
                    updated = true;
                }
            }
        }
        if (updated) {
            transactionRepo.saveAll(transactions);
        }
        return transactions;
    }

    @Transactional
    public Transaction issueBook(IssueRequest request) {
        User user = userService.getUserById(request.getMemberId());
        Book book = bookService.getBookById(request.getBookId());

        if (book.getAvailable() <= 0) {
            throw new BadRequestException("Book is out of stock.");
        }

        List<Transaction> activeTransactions = transactionRepo.findByUserAndStatus(user, Transaction.TransactionStatus.ISSUED);
        if (activeTransactions.size() >= 3) {
            throw new BadRequestException("Borrowing limit reached.");
        }

        for (Transaction t : transactionRepo.findByUser(user)) {
            if (t.getFine() > 0) throw new BadRequestException("Clear pending fines.");
            if (t.getStatus() == Transaction.TransactionStatus.ISSUED && t.getDueDate().isBefore(LocalDate.now())) {
                throw new BadRequestException("Return overdue books first.");
            }
        }

        book.setAvailable(book.getAvailable() - 1);
        bookService.saveBook(book);

        Transaction transaction = new Transaction();
        transaction.setUser(user);
        transaction.setBook(book);
        transaction.setIssueDate(LocalDate.now());
        transaction.setDueDate(LocalDate.now().plusDays(14));
        transaction.setStatus(Transaction.TransactionStatus.ISSUED);
        transaction.setFine(0.0);

        return transactionRepo.save(transaction);
    }

    @Transactional
    public Transaction returnBook(Long transactionId) {
        Transaction transaction = transactionRepo.findById(transactionId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found."));

        if (transaction.getStatus() == Transaction.TransactionStatus.RETURNED) {
            throw new BadRequestException("Book is already returned.");
        }

        LocalDate now = LocalDate.now();
        if (now.isAfter(transaction.getDueDate())) {
            long daysLate = ChronoUnit.DAYS.between(transaction.getDueDate(), now);
            double currentFine = daysLate * 10.0;
            transaction.setFine(currentFine);
        }

        if (transaction.getFine() != null && transaction.getFine() > 0 
            && transaction.getPaymentStatus() != Transaction.PaymentStatus.PAID) {
            transactionRepo.save(transaction);
            throw new BadRequestException("Clear pending fines first.");
        }

        transaction.setReturnDate(now);
        transaction.setStatus(Transaction.TransactionStatus.RETURNED);

        Book book = transaction.getBook();
        book.setAvailable(book.getAvailable() + 1);
        bookService.saveBook(book);

        return transactionRepo.save(transaction);
    }
}
