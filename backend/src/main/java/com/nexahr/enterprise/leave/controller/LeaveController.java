package com.nexahr.enterprise.leave.controller;

import com.nexahr.enterprise.common.dto.ApiResponse;
import com.nexahr.enterprise.common.dto.PagedResponse;
import com.nexahr.enterprise.identity.security.CurrentUser;
import com.nexahr.enterprise.identity.security.UserPrincipal;
import com.nexahr.enterprise.leave.dto.LeaveDtos.*;
import com.nexahr.enterprise.leave.entity.LeaveStatus;
import com.nexahr.enterprise.leave.service.LeaveService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/leaves")
@RequiredArgsConstructor
@Tag(name = "5. Leave Management", description = "Leave types, balances, leave application, and direct-manager atomic approval")
public class LeaveController {

    private final LeaveService leaveService;

    @GetMapping("/types")
    @Operation(summary = "List configured leave types")
    public ApiResponse<List<LeaveTypeDto>> types() {
        return ApiResponse.ok(leaveService.getLeaveTypes());
    }

    @GetMapping("/balances/my")
    @Operation(summary = "Get current employee's leave balances")
    public ApiResponse<List<LeaveBalanceDto>> myBalances(
            @CurrentUser UserPrincipal principal,
            @RequestParam(required = false) Integer year
    ) {
        return ApiResponse.ok(leaveService.getBalances(principal.getEmployeeId(), year));
    }

    @GetMapping("/balances/{employeeId}")
    @PreAuthorize("hasAnyAuthority('TEAM_VIEW', 'EMPLOYEE_UPDATE', 'SALARY_MANAGE', 'ROLE_MANAGE')")
    @Operation(summary = "Get leave balances for a specific employee")
    public ApiResponse<List<LeaveBalanceDto>> employeeBalances(
            @PathVariable Integer employeeId,
            @RequestParam(required = false) Integer year
    ) {
        return ApiResponse.ok(leaveService.getBalances(employeeId, year));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('LEAVE_APPLY')")
    @Operation(summary = "Apply for leave with overlap and balance validation")
    public ApiResponse<LeaveRequestDto> apply(
            @CurrentUser UserPrincipal principal,
            @Valid @RequestBody ApplyLeaveRequest request
    ) {
        return ApiResponse.ok("Leave request submitted", leaveService.applyLeave(principal.getEmployeeId(), request));
    }

    @GetMapping("/my")
    @Operation(summary = "List authenticated employee's leave requests")
    public ApiResponse<PagedResponse<LeaveRequestDto>> myRequests(
            @CurrentUser UserPrincipal principal,
            @RequestParam(required = false) LeaveStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ApiResponse.ok(leaveService.getLeaves(principal.getEmployeeId(), status, page, size));
    }

    @GetMapping("/team")
    @PreAuthorize("hasAuthority('TEAM_VIEW')")
    @Operation(summary = "List leave requests for direct reports of the authenticated manager")
    public ApiResponse<List<LeaveRequestDto>> teamRequests(
            @CurrentUser UserPrincipal principal,
            @RequestParam(required = false) LeaveStatus status
    ) {
        return ApiResponse.ok(leaveService.getTeamLeaveRequests(principal.getEmployeeId(), status));
    }

    @GetMapping
    @PreAuthorize("hasAnyAuthority('EMPLOYEE_UPDATE', 'SALARY_MANAGE', 'ROLE_MANAGE')")
    @Operation(summary = "HR/Admin: List all leave requests across the organization")
    public ApiResponse<PagedResponse<LeaveRequestDto>> allRequests(
            @RequestParam(required = false) Integer employeeId,
            @RequestParam(required = false) LeaveStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ApiResponse.ok(leaveService.getLeaves(employeeId, status, page, size));
    }

    @PatchMapping("/{leaveRequestId}/review")
    @PreAuthorize("hasAuthority('LEAVE_REVIEW_TEAM')")
    @Operation(summary = "Approve or reject a direct report's leave request (atomic balance + attendance update)")
    public ApiResponse<LeaveRequestDto> review(
            @PathVariable Integer leaveRequestId,
            @CurrentUser UserPrincipal principal,
            @Valid @RequestBody ReviewLeaveRequest request
    ) {
        return ApiResponse.ok("Leave request reviewed",
                leaveService.reviewLeave(leaveRequestId, principal.getEmployeeId(), request.getApproved()));
    }

    @PatchMapping("/{leaveRequestId}/cancel")
    @PreAuthorize("hasAuthority('LEAVE_APPLY')")
    @Operation(summary = "Cancel a pending leave request")
    public ApiResponse<LeaveRequestDto> cancel(
            @PathVariable Integer leaveRequestId,
            @CurrentUser UserPrincipal principal
    ) {
        return ApiResponse.ok("Leave request cancelled",
                leaveService.cancelLeave(leaveRequestId, principal.getEmployeeId()));
    }
}
