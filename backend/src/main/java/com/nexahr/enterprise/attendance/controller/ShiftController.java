package com.nexahr.enterprise.attendance.controller;

import com.nexahr.enterprise.attendance.dto.AttendanceDtos.CreateShiftRequest;
import com.nexahr.enterprise.attendance.dto.AttendanceDtos.ShiftDto;
import com.nexahr.enterprise.attendance.service.ShiftService;
import com.nexahr.enterprise.common.dto.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/shifts")
@RequiredArgsConstructor
@Tag(name = "4A. Shift Schedules", description = "Work shift schedules and grace periods")
public class ShiftController {

    private final ShiftService shiftService;

    @GetMapping
    @Operation(summary = "List all shifts")
    public ApiResponse<List<ShiftDto>> listShifts() {
        return ApiResponse.ok(shiftService.getAllShifts());
    }

    @PostMapping
    @PreAuthorize("hasAnyAuthority('EMPLOYEE_CREATE', 'ROLE_MANAGE')")
    @Operation(summary = "Create a new shift schedule")
    public ApiResponse<ShiftDto> createShift(@Valid @RequestBody CreateShiftRequest request) {
        return ApiResponse.ok("Shift created", shiftService.createShift(request));
    }
}
