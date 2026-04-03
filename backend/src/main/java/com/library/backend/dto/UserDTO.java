package com.library.backend.dto;

import com.library.backend.model.UserRole;
import com.library.backend.model.Department;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserDTO {
    private Long id;
    private String userId;
    private String name;
    private String email;
    private Department department;
    private UserRole role;
    private String employeeId;
    private String phone;
    private String profileImage; // Base64 string
}
