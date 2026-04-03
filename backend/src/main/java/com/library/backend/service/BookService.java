package com.library.backend.service;

import com.library.backend.exception.BadRequestException;
import com.library.backend.exception.ResourceNotFoundException;
import com.library.backend.model.Book;
import com.library.backend.repository.BookRepo;
import com.library.backend.repository.BorrowRequestRepo;
import com.library.backend.repository.ReturnRequestRepo;
import com.library.backend.repository.TransactionRepo;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

@Service
public class BookService {

    private final BookRepo bookRepo;
    private final TransactionRepo transactionRepo;
    private final BorrowRequestRepo borrowRequestRepo;
    private final ReturnRequestRepo returnRequestRepo;
    private final jakarta.persistence.EntityManager entityManager;

    public BookService(BookRepo bookRepo, TransactionRepo transactionRepo, BorrowRequestRepo borrowRequestRepo, ReturnRequestRepo returnRequestRepo, jakarta.persistence.EntityManager entityManager) {
        this.bookRepo = bookRepo;
        this.transactionRepo = transactionRepo;
        this.borrowRequestRepo = borrowRequestRepo;
        this.returnRequestRepo = returnRequestRepo;
        this.entityManager = entityManager;
    }

    public List<Book> getAllBooks() {
        return bookRepo.findAll();
    }

    public Book getBookById(Long id) {
        return bookRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Book not found with id: " + id));
    }

    private String formatProperCase(String input) {
        if (input == null || input.trim().isEmpty()) return input;
        String[] words = input.trim().split("\\s+");
        StringBuilder sb = new StringBuilder();
        for (String word : words) {
            if (word.length() > 0) {
                sb.append(Character.toUpperCase(word.charAt(0)))
                  .append(word.substring(1).toLowerCase())
                  .append(" ");
            }
        }
        return sb.toString().trim();
    }

    public Book addBook(Book book) {
        if (bookRepo.existsByIsbn(book.getIsbn())) {
            throw new BadRequestException("Book with this ISBN already exists.");
        }
        book.setTitle(formatProperCase(book.getTitle()));
        book.setAuthor(formatProperCase(book.getAuthor()));
        book.setCategory(book.getCategory().trim());
        book.setAvailable(book.getQuantity());
        return bookRepo.save(book);
    }



    public Book saveBook(Book book) {
        return bookRepo.save(book);
    }

    public Book updateBook(Long id, Book bookDetails) {
        Book book = getBookById(id);
        
        int diff = bookDetails.getQuantity() - book.getQuantity();
        int newAvailable = book.getAvailable() + diff;
        
        if (newAvailable < 0) {
            throw new BadRequestException("Cannot decrease quantity below currently issued books.");
        }
        
        book.setTitle(bookDetails.getTitle());
        book.setAuthor(bookDetails.getAuthor());
        book.setIsbn(bookDetails.getIsbn());
        book.setCategory(bookDetails.getCategory());
        book.setQuantity(bookDetails.getQuantity());
        book.setAvailable(newAvailable);
        
        if (bookDetails.getImage() != null) {
            book.setImage(bookDetails.getImage());
        }
        
        return bookRepo.save(book);
    }

    @Transactional
    public void deleteBook(Long id) {
        Book book = getBookById(id);
        
        // 1. Delete from reservations (native table with no JPA model)
        entityManager.createNativeQuery("DELETE FROM reservations WHERE book_id = :bookId")
                .setParameter("bookId", id)
                .executeUpdate();

        // 2. Delete return requests (which reference transactions)
        returnRequestRepo.deleteAllByBook(book);
        
        // 3. Delete borrow requests
        borrowRequestRepo.deleteAllByBook(book);
        
        // 4. Delete transactions
        transactionRepo.deleteAllByBook(book);
        
        // 5. Finally delete the book
        bookRepo.delete(book);
    }

    public String saveImage(MultipartFile file) throws Exception {
        return null; // Deprecated, but keeping signature if needed by controllers temporarily
    }

    public String getImagePath(String filename) {
        return null; // Deprecated
    }

    @Transactional
    public void clearAllBooks() {
        if (bookRepo.count() == 0) {
            throw new BadRequestException("No books available to delete");
        }
        
        // Disable FK checks to allow clean truncate/delete
        entityManager.createNativeQuery("SET FOREIGN_KEY_CHECKS = 0").executeUpdate();
        
        try {
            // Delete content from all related tables
            entityManager.createNativeQuery("DELETE FROM transactions").executeUpdate();
            entityManager.createNativeQuery("DELETE FROM borrow_requests").executeUpdate();
            entityManager.createNativeQuery("DELETE FROM return_requests").executeUpdate();
            entityManager.createNativeQuery("DELETE FROM reservations").executeUpdate();
            
            // Delete all books
            bookRepo.deleteAll();
            
            // Reset auto-increment
            entityManager.createNativeQuery("ALTER TABLE books AUTO_INCREMENT = 1").executeUpdate();
        } finally {
            // Always re-enable FK checks
            entityManager.createNativeQuery("SET FOREIGN_KEY_CHECKS = 1").executeUpdate();
        }
    }
}
