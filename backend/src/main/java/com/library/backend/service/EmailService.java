package com.library.backend.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import java.time.LocalDate;

@Service
public class EmailService {

    @Autowired(required = false)
    private JavaMailSender mailSender;

    public void sendApprovalEmail(String userEmail, String bookName, LocalDate dueDate) {
        if (mailSender == null) { System.out.println("[EMAIL-SIM] Approval -> " + userEmail); return; }
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(userEmail);
        message.setSubject("Book Request Approved");
        message.setText("Hello,\n\nYour request to borrow the book \"" + bookName + "\" has been APPROVED.\n\nDue Date: " + dueDate + "\n\nThank you.");
        mailSender.send(message);
    }

    public void sendRejectionEmail(String userEmail, String bookName) {
        if (mailSender == null) { System.out.println("[EMAIL-SIM] Rejection -> " + userEmail); return; }
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(userEmail);
        message.setSubject("Book Request Rejected");
        message.setText("Hello,\n\nYour request to borrow the book \"" + bookName + "\" has been REJECTED.\n\nThank you.");
        mailSender.send(message);
    }

    public void sendResetPasswordEmail(String userEmail, String resetLink) {
        if (mailSender == null) { System.out.println("[EMAIL-SIM] Reset -> " + userEmail + " Link: " + resetLink); return; }
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(userEmail);
        message.setSubject("Password Reset Request");
        message.setText("Hello,\n\nReset your password here:\n\n" + resetLink + "\n\nValid for 15 minutes.\n\nThank you.");
        mailSender.send(message);
    }
}
