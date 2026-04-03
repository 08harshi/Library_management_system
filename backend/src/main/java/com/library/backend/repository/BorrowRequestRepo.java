package com.library.backend.repository;

import com.library.backend.model.BorrowRequest;
import com.library.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.List;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.transaction.annotation.Transactional;

@Repository
public interface BorrowRequestRepo extends JpaRepository<BorrowRequest, Long> {
    List<BorrowRequest> findByUserId(Long userId);
    List<BorrowRequest> findByStatus(BorrowRequest.RequestStatus status);
    List<BorrowRequest> findByUserOrderByRequestDateDesc(User user);
    Optional<BorrowRequest> findTopByUserIdAndBookIdAndStatusInOrderByIdDesc(Long userId, Long bookId, List<BorrowRequest.RequestStatus> statuses);

    @Modifying
    @Transactional
    void deleteAllByBook(com.library.backend.model.Book book);

    @Modifying
    @Transactional
    void deleteAllByUser(User user);
}
