package com.library.backend.repository;

import com.library.backend.model.ReturnRequest;
import com.library.backend.model.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ReturnRequestRepo extends JpaRepository<ReturnRequest, Long> {
    List<ReturnRequest> findByUserId(Long userId);
    List<ReturnRequest> findByStatus(ReturnRequest.RequestStatus status);
    Optional<ReturnRequest> findByTransaction(Transaction transaction);
    boolean existsByTransactionAndStatus(Transaction transaction, ReturnRequest.RequestStatus status);
    
    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.transaction.annotation.Transactional
    void deleteAllByBook(com.library.backend.model.Book book);

    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.transaction.annotation.Transactional
    void deleteAllByUser(com.library.backend.model.User user);
}
