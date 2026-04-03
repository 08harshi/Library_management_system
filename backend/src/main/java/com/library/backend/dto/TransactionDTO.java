package com.library.backend.dto;

import lombok.Data;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class TransactionDTO {
    private Long id;
    private String userName;
    private String userEmail;
    private Long userId;
    private String bookTitle;
    private String bookAuthor;
    private String bookIsbn;
    private Long bookId;
    private LocalDate issueDate;
    private LocalDate dueDate;
    private LocalDate returnDate;
    private Double fine;
    private String status;
    private String paymentStatus;
    private String paymentId;
    private LocalDateTime paymentDate;

    public static TransactionDTO from(com.library.backend.model.Transaction t) {
        TransactionDTO dto = new TransactionDTO();
        dto.setId(t.getId());
        dto.setIssueDate(t.getIssueDate());
        dto.setDueDate(t.getDueDate());
        dto.setReturnDate(t.getReturnDate());
        dto.setFine(t.getFine());
        dto.setStatus(t.getStatus() != null ? t.getStatus().name() : null);
        dto.setPaymentStatus(t.getPaymentStatus() != null ? t.getPaymentStatus().name() : null);
        dto.setPaymentId(t.getPaymentId());
        dto.setPaymentDate(t.getPaymentDate());
        if (t.getUser() != null) {
            dto.setUserId(t.getUser().getId());
            dto.setUserName(t.getUser().getName());
            dto.setUserEmail(t.getUser().getEmail());
        }
        if (t.getBook() != null) {
            dto.setBookId(t.getBook().getId());
            dto.setBookTitle(t.getBook().getTitle());
            dto.setBookAuthor(t.getBook().getAuthor());
            dto.setBookIsbn(t.getBook().getIsbn());
        }
        return dto;
    }
}
