package com.library.backend.repository;

import com.library.backend.model.Book;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BookRepo extends JpaRepository<Book, Long> {
    boolean existsByIsbn(String isbn);
}
