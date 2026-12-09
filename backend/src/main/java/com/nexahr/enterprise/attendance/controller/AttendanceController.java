package com.nexahr.enterprise.attendance.controller;

import com.nexahr.enterprise.attendance.dto.AttendanceDtos.AttendanceRecordDto;
import com.nexahr.enterprise.attendance.dto.AttendanceDtos.TodayAttendanceStatusDto;
import com.nexahr.enterprise.attendance.service.AttendanceService;
import com.nexahr.enterprise.common.dto.ApiResponse;
import com.nexahr.enterprise.common.dto.PagedResponse;
import com.nexahr.enterprise.identity.security.CurrentUser;
import com.nexahr.enterprise.identity.security.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/attendance")
@RequiredArgsConstructor
@Tag(name = "4B. Attendance Tracking", description = "Shift-aware check-in/check-out, overtime computation, and attendance logs")
public class AttendanceController {

    private final AttendanceService attendanceService;

    @GetMapping("/today")
    @Operation(summary = "Get today's shift and attendance status for the current employee")
    public ApiResponse<TodayAttendanceStatusDto> today(@CurrentUser UserPrincipal principal) {
        return ApiResponse.ok(attendanceService.getTodayStatus(principal.getEmployeeId()));
    }

    @PostMapping("/check-in")
    @PreAuthorize("hasAuthority('ATTENDANCE_MARK')")
    @Operation(summary = "Shift-aware check-in (evaluates PRESENT vs LATE against grace_minutes)")
    public ApiResponse<AttendanceRecordDto> checkIn(@CurrentUser UserPrincipal principal) {
        return ApiResponse.ok("Checked in successfully", attendanceService.checkIn(principal.getEmployeeId()));
    }

    @PostMapping("/check-out")
    @PreAuthorize("hasAuthority('ATTENDANCE_MARK')")
    @Operation(summary = "Check-out and automatically compute overtime_minutes beyond shift end_time")
    public ApiResponse<AttendanceRecordDto> checkOut(@CurrentUser UserPrincipal principal) {
        return ApiResponse.ok("Checked out successfully", attendanceService.checkOut(principal.getEmployeeId()));
    }

    @GetMapping("/my")
    @Operation(summary = "Get current employee attendance records in date range")
    public ApiResponse<List<AttendanceRecordDto>> myAttendance(
            @CurrentUser UserPrincipal principal,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate
    ) {
        return ApiResponse.ok(attendanceService.getAttendanceRange(principal.getEmployeeId(), startDate, endDate));
    }

    @GetMapping
    @PreAuthorize("hasAnyAuthority('TEAM_VIEW', 'EMPLOYEE_UPDATE', 'SALARY_MANAGE', 'ROLE_MANAGE')")
    @Operation(summary = "Query paginated attendance records across employees")
    public ApiResponse<PagedResponse<AttendanceRecordDto>> listAttendance(
            @RequestParam(required = false) Integer employeeId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "30") int size
    ) {
        return ApiResponse.ok(attendanceService.getPagedAttendance(employeeId, startDate, endDate, page, size));
    }
}
