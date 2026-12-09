package com.nexahr.enterprise.identity.controller;

import com.nexahr.enterprise.common.dto.ApiResponse;
import com.nexahr.enterprise.identity.dto.AuthDtos.*;
import com.nexahr.enterprise.identity.security.CurrentUser;
import com.nexahr.enterprise.identity.security.JwtAuthenticationFilter;
import com.nexahr.enterprise.identity.security.UserPrincipal;
import com.nexahr.enterprise.identity.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Tag(name = "1. Identity & Authentication", description = "DB-backed stateful JWT login, logout, session introspection, and global session invalidation")
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    @Operation(summary = "Authenticate and issue stateful DB-backed JWT")
    public ApiResponse<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        return ApiResponse.ok("Login successful", authService.login(request));
    }

    @PostMapping("/logout")
    @Operation(summary = "Revoke current JWT token from database")
    public ApiResponse<Void> logout(HttpServletRequest request) {
        String token = JwtAuthenticationFilter.resolveBearerToken(request);
        authService.logout(token);
        return ApiResponse.ok("Logged out successfully", null);
    }

    @GetMapping("/me")
    @Operation(summary = "Get current authenticated user and real-time DB permissions")
    public ApiResponse<UserSessionInfo> me(@CurrentUser UserPrincipal principal) {
        return ApiResponse.ok(authService.getCurrentSession(principal));
    }

    @GetMapping("/demo-accounts")
    @Operation(summary = "List pre-seeded demo role accounts")
    public ApiResponse<List<DemoAccountInfo>> demoAccounts() {
        return ApiResponse.ok(authService.getDemoAccounts());
    }

    @PostMapping("/sessions/invalidate-all")
    @PreAuthorize("hasAuthority('ROLE_MANAGE')")
    @Operation(summary = "Admin: Invalidate all active JWT sessions across the organization")
    public ApiResponse<SessionInvalidateResponse> invalidateAllSessions() {
        return ApiResponse.ok("All active JWT sessions invalidated", authService.invalidateAllSessions());
    }
}
