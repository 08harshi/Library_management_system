package com.library.backend.service;

import com.library.backend.dto.DashboardStats;
import com.library.backend.model.Transaction;
import com.library.backend.repository.BookRepo;
import com.library.backend.repository.UserRepo;
import com.library.backend.repository.TransactionRepo;
import org.springframework.stereotype.Service;

import java.time.LocalDate;

@Service
public class DashboardService {

    private final BookRepo bookRepo;
    private final UserRepo userRepo;
    private final TransactionRepo transactionRepo;

    public DashboardService(BookRepo bookRepo, UserRepo userRepo, TransactionRepo transactionRepo) {
        this.bookRepo = bookRepo;
        this.userRepo = userRepo;
        this.transactionRepo = transactionRepo;
    }

    @org.springframework.transaction.annotation.Transactional(readOnly = true)
    public DashboardStats getDashboardStats() {
        long totalBooks = bookRepo.count();
        long totalMembers = userRepo.count();
        
        long issuedBooks = transactionRepo.findAll().stream()
                .filter(t -> t.getStatus() == Transaction.TransactionStatus.ISSUED)
                .count();
                
        long overdueBooks = transactionRepo.findAll().stream()
                .filter(t -> t.getStatus() == Transaction.TransactionStatus.ISSUED && t.getDueDate().isBefore(LocalDate.now()))
                .count();

        return new DashboardStats(totalBooks, totalMembers, issuedBooks, overdueBooks);
    }
}
