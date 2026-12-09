package com.nexahr.enterprise.identity.controller;

import com.nexahr.enterprise.common.dto.ApiResponse;
import com.nexahr.enterprise.identity.dto.RbacDtos.*;
import com.nexahr.enterprise.identity.security.CurrentUser;
import com.nexahr.enterprise.identity.security.UserPrincipal;
import com.nexahr.enterprise.identity.service.RbacAdminService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/rbac")
@RequiredArgsConstructor
@PreAuthorize("hasAuthority('ROLE_MANAGE')")
@Tag(name = "1B. Dynamic RBAC Administration", description = "Live role-permission matrix, user role assignments, and account status controls")
public class RbacAdminController {

    private final RbacAdminService rbacAdminService;

    @GetMapping("/matrix")
    @Operation(summary = "Get all roles, permissions, and current mappings")
    public ApiResponse<RbacMatrixResponse> getMatrix() {
        return ApiResponse.ok(rbacAdminService.getRbacMatrix());
    }

    @PutMapping("/roles/{roleId}/permissions/{permissionId}")
    @Operation(summary = "Enable or revoke a permission on a role in real time")
    public ApiResponse<RoleDto> togglePermission(
            @PathVariable Integer roleId,
            @PathVariable Integer permissionId,
            @Valid @RequestBody TogglePermissionRequest request
    ) {
        return ApiResponse.ok("Permission updated",
                rbacAdminService.toggleRolePermission(roleId, permissionId, request.getEnabled()));
    }

    @GetMapping("/users")
    @Operation(summary = "List all user accounts with status and roles")
    public ApiResponse<List<UserAccountDto>> listUsers() {
        return ApiResponse.ok(rbacAdminService.getAllUsers());
    }

    @PatchMapping("/users/{userId}/status")
    @Operation(summary = "Update user account status (ACTIVE, INACTIVE, LOCKED)")
    public ApiResponse<UserAccountDto> updateUserStatus(
            @PathVariable Integer userId,
            @Valid @RequestBody UpdateUserStatusRequest request,
            @CurrentUser UserPrincipal principal
    ) {
        return ApiResponse.ok("User status updated",
                rbacAdminService.updateUserStatus(userId, request.getStatus(), principal.getUserId()));
    }

    @PutMapping("/users/{userId}/roles")
    @Operation(summary = "Assign roles to a user account")
    public ApiResponse<UserAccountDto> updateUserRoles(
            @PathVariable Integer userId,
            @Valid @RequestBody UpdateUserRolesRequest request
    ) {
        return ApiResponse.ok("User roles updated",
                rbacAdminService.updateUserRoles(userId, request.getRoleNames()));
    }
}
