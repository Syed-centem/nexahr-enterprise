package com.nexahr.enterprise.identity.dto;

import com.nexahr.enterprise.identity.entity.UserStatus;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.List;
import java.util.Set;

public class RbacDtos {

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class PermissionDto {
        private Integer permissionId;
        private String permissionCode;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class RoleDto {
        private Integer roleId;
        private String roleName;
        private Set<String> permissions;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class RbacMatrixResponse {
        private List<RoleDto> roles;
        private List<PermissionDto> permissions;
    }

    @Data
    public static class TogglePermissionRequest {
        @NotNull(message = "enabled flag is required")
        private Boolean enabled;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class UserAccountDto {
        private Integer userId;
        private Integer employeeId;
        private String employeeCode;
        private String fullName;
        private String email;
        private String departmentName;
        private String designationName;
        private UserStatus status;
        private Instant lastLoginAt;
        private Set<String> roles;
    }

    @Data
    public static class UpdateUserStatusRequest {
        @NotNull(message = "Status is required")
        private UserStatus status;
    }

    @Data
    public static class UpdateUserRolesRequest {
        @NotEmpty(message = "At least one role is required")
        private Set<String> roleNames;
    }
}
