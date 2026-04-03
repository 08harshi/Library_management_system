package com.library.backend.controller;

import com.library.backend.dto.BookDTO;
import com.library.backend.model.Book;
import com.library.backend.service.BookService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;
import java.util.HashMap;
import java.util.Map;
import java.util.Base64;
import java.util.stream.Collectors;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@RestController
@RequestMapping("/api/books")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5175"})
public class BookController {

    private static final Logger logger = LoggerFactory.getLogger(BookController.class);
    private final BookService bookService;

    public BookController(BookService bookService) {
        this.bookService = bookService;
    }

    @GetMapping
    public ResponseEntity<List<BookDTO>> getAllBooks() {
        List<BookDTO> dtos = bookService.getAllBooks().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    @GetMapping("/{id}")
    public ResponseEntity<BookDTO> getBookById(@PathVariable("id") Long id) {
        return ResponseEntity.ok(convertToDTO(bookService.getBookById(id)));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public ResponseEntity<BookDTO> addBook(@Valid @RequestBody Book book) {
        return ResponseEntity.ok(convertToDTO(bookService.addBook(book)));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public ResponseEntity<BookDTO> updateBook(@PathVariable("id") Long id, @Valid @RequestBody Book book) {
        return ResponseEntity.ok(convertToDTO(bookService.updateBook(id, book)));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBook(@PathVariable("id") Long id) {
        bookService.deleteBook(id);
        return ResponseEntity.noContent().build();
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/add-with-image")
    public ResponseEntity<?> addBookWithImage(
            @RequestParam("title") String title,
            @RequestParam("author") String author,
            @RequestParam("isbn") String isbn,
            @RequestParam("category") String category,
            @RequestParam("quantity") Integer quantity,
            @RequestParam(value = "file", required = false) MultipartFile file) {
        try {
            Book book = new Book();
            book.setTitle(title);
            book.setAuthor(author);
            book.setIsbn(isbn);
            book.setCategory(category);
            book.setQuantity(quantity);
            
            if (file != null && !file.isEmpty()) {
                book.setImage(file.getBytes());
            }
            
            Book savedBook = bookService.addBook(book);
            return ResponseEntity.ok(convertToDTO(savedBook));
        } catch (Exception e) {
            logger.error("Error adding book with image: " + e.getMessage());
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to add book: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/{id}/update-with-image")
    public ResponseEntity<?> updateBookWithImage(
            @PathVariable("id") Long id,
            @RequestParam("title") String title,
            @RequestParam("author") String author,
            @RequestParam("isbn") String isbn,
            @RequestParam("category") String category,
            @RequestParam("quantity") Integer quantity,
            @RequestParam(value = "file", required = false) MultipartFile file) {
        try {
            Book bookDetails = new Book();
            bookDetails.setTitle(title);
            bookDetails.setAuthor(author);
            bookDetails.setIsbn(isbn);
            bookDetails.setCategory(category);
            bookDetails.setQuantity(quantity);
            
            if (file != null && !file.isEmpty()) {
                bookDetails.setImage(file.getBytes());
            } else {
                // If no new file, keep the existing image
                Book existingBook = bookService.getBookById(id);
                bookDetails.setImage(existingBook.getImage());
            }
            
            Book updatedBook = bookService.updateBook(id, bookDetails);
            return ResponseEntity.ok(convertToDTO(updatedBook));
        } catch (Exception e) {
            logger.error("Error updating book with image: " + e.getMessage());
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to update book: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    private BookDTO convertToDTO(Book book) {
        BookDTO dto = new BookDTO();
        dto.setId(book.getId());
        dto.setTitle(book.getTitle());
        dto.setAuthor(book.getAuthor());
        dto.setIsbn(book.getIsbn());
        dto.setCategory(book.getCategory());
        dto.setQuantity(book.getQuantity());
        dto.setAvailable(book.getAvailable());
        if (book.getImage() != null) {
            dto.setImage(Base64.getEncoder().encodeToString(book.getImage()));
        }
        return dto;
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/clear")
    public ResponseEntity<?> clearAllBooks() {
        try {
            if (bookService.getAllBooks().isEmpty()) {
                Map<String, String> response = new HashMap<>();
                response.put("message", "There are no books to delete");
                return ResponseEntity.ok(response);
            }
            
            bookService.clearAllBooks();
            Map<String, String> response = new HashMap<>();
            response.put("message", "All books deleted successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            logger.error("Error clearing books: " + e.getMessage());
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to clear books: " + e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
}
