package com.library.backend.model;

import jakarta.persistence.*;
import lombok.*;

import jakarta.validation.constraints.*;

@Entity
@Table(name = "books")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Book {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @NotBlank(message = "Title is required")
    @Size(min = 3, max = 100, message = "Title must be between 3 and 100 characters")
    @Pattern(regexp = "^[A-Za-z0-9 ]+$", message = "Title can only contain alphabets, numbers, and spaces")
    @Column(nullable = false)
    private String title;

    @NotBlank(message = "Author is required")
    @Size(min = 3, max = 50, message = "Author must be between 3 and 50 characters")
    @Pattern(regexp = "^[A-Za-z ]+$", message = "Author can only contain alphabets and spaces")
    @Column(nullable = false)
    private String author;

    @NotBlank(message = "ISBN is required")
    @Pattern(regexp = "^(\\d{10}|\\d{13})$", message = "ISBN must be exactly 10 or 13 digits")
    @Column(nullable = false, unique = true)
    private String isbn;

    @NotBlank(message = "Category is required")
    @Pattern(regexp = "^[A-Za-z ]+$", message = "Category must contain only alphabets and spaces")
    @Column(nullable = false)
    private String category;

    @NotNull(message = "Quantity is required")
    @Min(value = 1, message = "Quantity must be at least 1")
    @Max(value = 1000, message = "Quantity cannot exceed 1000")
    @Column(nullable = false)
    private Integer quantity;
    
    @Column(nullable = false)
    private Integer available;

    @Lob
    @Column(name = "image", columnDefinition = "LONGBLOB")
    private byte[] image;
}
