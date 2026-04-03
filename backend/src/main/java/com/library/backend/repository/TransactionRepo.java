package com.library.backend.repository;

import com.library.backend.model.Transaction;
import com.library.backend.model.User;
import com.library.backend.model.Book;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Repository
public interface TransactionRepo extends JpaRepository<Transaction, Long> {
    List<Transaction> findByUserId(Long userId);
    List<Transaction> findByUser(User user);
    List<Transaction> findByUserAndStatus(User user, Transaction.TransactionStatus status);
    List<Transaction> findByBookAndStatus(Book book, Transaction.TransactionStatus status);
    long countByUserAndStatus(User user, Transaction.TransactionStatus status);

    @Modifying
    @Transactional
    void deleteAllByBook(com.library.backend.model.Book book);

    @Modifying
    @Transactional
    void deleteAllByUser(User user);
}
