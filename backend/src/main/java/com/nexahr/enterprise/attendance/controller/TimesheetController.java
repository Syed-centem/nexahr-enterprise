package com.nexahr.enterprise.attendance.controller;

import com.nexahr.enterprise.attendance.dto.AttendanceDtos.*;
import com.nexahr.enterprise.attendance.entity.TimesheetStatus;
import com.nexahr.enterprise.attendance.service.TimesheetService;
import com.nexahr.enterprise.common.dto.ApiResponse;
import com.nexahr.enterprise.identity.security.CurrentUser;
import com.nexahr.enterprise.identity.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/timesheets")
@RequiredArgsConstructor
@Tag(name = "4C. Timesheets", description = "Work log submission and direct-manager review workflow")
public class TimesheetController {

    private final TimesheetService timesheetService;

    @PostMapping
    @PreAuthorize("hasAuthority('ATTENDANCE_MARK')")
    @Operation(summary = "Submit a timesheet entry")
    public ApiResponse<TimesheetDto> submit(
            @CurrentUser UserPrincipal principal,
            @Valid @RequestBody SubmitTimesheetRequest request
    ) {
        return ApiResponse.ok("Timesheet submitted", timesheetService.submitTimesheet(principal.getEmployeeId(), request));
    }

    @GetMapping("/my")
    @Operation(summary = "List authenticated employee's timesheets")
    public ApiResponse<List<TimesheetDto>> myTimesheets(
            @CurrentUser UserPrincipal principal,
            @RequestParam(required = false) TimesheetStatus status
    ) {
        return ApiResponse.ok(timesheetService.getTimesheets(principal.getEmployeeId(), status));
    }

    @GetMapping("/team")
    @PreAuthorize("hasAuthority('TEAM_VIEW')")
    @Operation(summary = "List timesheets for direct reports of the authenticated manager")
    public ApiResponse<List<TimesheetDto>> teamTimesheets(
            @CurrentUser UserPrincipal principal,
            @RequestParam(required = false) TimesheetStatus status
    ) {
        return ApiResponse.ok(timesheetService.getTeamTimesheets(principal.getEmployeeId(), status));
    }

    @PatchMapping("/{timesheetId}/review")
    @PreAuthorize("hasAuthority('LEAVE_REVIEW_TEAM')")
    @Operation(summary = "Approve or reject a direct report's timesheet (direct manager only)")
    public ApiResponse<TimesheetDto> review(
            @PathVariable Integer timesheetId,
            @CurrentUser UserPrincipal principal,
            @Valid @RequestBody ReviewTimesheetRequest request
    ) {
        return ApiResponse.ok("Timesheet reviewed",
                timesheetService.reviewTimesheet(timesheetId, principal.getEmployeeId(), request.getApproved()));
    }
}
