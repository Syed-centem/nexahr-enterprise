package com.nexahr.enterprise.identity.dto;

import com.nexahr.enterprise.identity.entity.UserStatus;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.List;
import java.util.Set;

public class AuthDtos {

    @Data
    public static class LoginRequest {
        @NotBlank(message = "Email is required")
        @Email(message = "Must be a valid email address")
        private String email;

        @NotBlank(message = "Password is required")
        private String password;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class LoginResponse {
        private String accessToken;
        private Instant expiresAt;
        private UserSessionInfo user;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class UserSessionInfo {
        private Integer userId;
        private Integer employeeId;
        private String employeeCode;
        private String firstName;
        private String lastName;
        private String fullName;
        private String email;
        private String departmentName;
        private String designationName;
        private String locationName;
        private String shiftName;
        private Integer managerId;
        private String managerName;
        private UserStatus status;
        private Instant lastLoginAt;
        private Set<String> roles;
        private Set<String> permissions;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class DemoAccountInfo {
        private String role;
        private String label;
        private String email;
        private String fullName;
        private String designation;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class SessionInvalidateResponse {
        private int revokedTokensCount;
    }
}
