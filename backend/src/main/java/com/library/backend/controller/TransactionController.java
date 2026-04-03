package com.library.backend.controller;

import com.library.backend.dto.IssueRequest;
import com.library.backend.dto.TransactionDTO;
import com.library.backend.service.TransactionService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/transactions")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174", "http://localhost:5175"})
public class TransactionController {

    private final TransactionService transactionService;

    public TransactionController(TransactionService transactionService) {
        this.transactionService = transactionService;
    }

    @GetMapping
    public ResponseEntity<List<TransactionDTO>> getAllTransactions() {
        List<TransactionDTO> dtos = transactionService.getAllTransactions()
                .stream().map(TransactionDTO::from).collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    @GetMapping("/{id}")
    public ResponseEntity<TransactionDTO> getTransactionById(@PathVariable("id") Long id) {
        return ResponseEntity.ok(TransactionDTO.from(transactionService.getTransactionById(id)));
    }

    @GetMapping("/my")
    public ResponseEntity<List<TransactionDTO>> getMyTransactions(java.security.Principal principal) {
        List<TransactionDTO> dtos = transactionService.getMyTransactions(principal.getName())
                .stream().map(TransactionDTO::from).collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    @PostMapping("/issue")
    public ResponseEntity<TransactionDTO> issueBook(@RequestBody IssueRequest request) {
        return ResponseEntity.ok(TransactionDTO.from(transactionService.issueBook(request)));
    }

    @PostMapping("/return/{id}")
    public ResponseEntity<TransactionDTO> returnBook(@PathVariable("id") Long id) {
        return ResponseEntity.ok(TransactionDTO.from(transactionService.returnBook(id)));
    }
}
