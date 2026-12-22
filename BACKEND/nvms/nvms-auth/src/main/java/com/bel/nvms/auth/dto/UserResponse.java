package com.bel.nvms.auth.dto;

import lombok.Builder;
import lombok.Data;

import java.util.UUID;

@Data
@Builder
public class UserResponse {
    private UUID publicId;
    private String empId;
    private String name;
    private String email;
    private String mobile;
    private boolean isLocked;
    private String role;
}
