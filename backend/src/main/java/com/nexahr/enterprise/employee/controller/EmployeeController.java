package com.nexahr.enterprise.employee.controller;

import com.nexahr.enterprise.common.dto.ApiResponse;
import com.nexahr.enterprise.common.dto.PagedResponse;
import com.nexahr.enterprise.employee.dto.EmployeeDtos.*;
import com.nexahr.enterprise.employee.entity.EmployeeStatus;
import com.nexahr.enterprise.employee.entity.EmploymentType;
import com.nexahr.enterprise.employee.service.EmployeeService;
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
@RequestMapping("/api/employees")
@RequiredArgsConstructor
@Tag(name = "2. Employee Management", description = "Directory search, Org Chart tree, Employee 360 profile, self-service updates, and onboarding")
public class EmployeeController {

    private final EmployeeService employeeService;

    @GetMapping
    @Operation(summary = "Search and paginate employees with department, location, status, and type filters")
    public ApiResponse<PagedResponse<EmployeeDto>> list(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Integer departmentId,
            @RequestParam(required = false) Integer locationId,
            @RequestParam(required = false) EmployeeStatus status,
            @RequestParam(required = false) EmploymentType employmentType,
            @RequestParam(required = false) Integer managerId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ApiResponse.ok(employeeService.searchEmployees(
                search, departmentId, locationId, status, employmentType, managerId, page, size));
    }

    @GetMapping("/org-chart")
    @Operation(summary = "Build hierarchical reporting tree from manager_id chains")
    public ApiResponse<List<OrgChartNodeDto>> orgChart() {
        return ApiResponse.ok(employeeService.getOrgChart());
    }

    @GetMapping("/my-team")
    @PreAuthorize("hasAuthority('TEAM_VIEW')")
    @Operation(summary = "Get direct reports of the authenticated manager")
    public ApiResponse<List<EmployeeDto>> myTeam(@CurrentUser UserPrincipal principal) {
        return ApiResponse.ok(employeeService.getDirectReports(principal.getEmployeeId()));
    }

    @GetMapping("/me")
    @PreAuthorize("hasAuthority('PROFILE_VIEW_SELF')")
    @Operation(summary = "Get authenticated employee's own profile")
    public ApiResponse<EmployeeDto> myProfile(@CurrentUser UserPrincipal principal) {
        return ApiResponse.ok(employeeService.getEmployeeById(principal.getEmployeeId()));
    }

    @PutMapping("/me")
    @PreAuthorize("hasAuthority('PROFILE_UPDATE_SELF')")
    @Operation(summary = "Update authenticated employee's personal profile details")
    public ApiResponse<EmployeeDto> updateMyProfile(
            @CurrentUser UserPrincipal principal,
            @Valid @RequestBody UpdateSelfProfileRequest request
    ) {
        return ApiResponse.ok("Profile updated", employeeService.updateSelfProfile(principal.getEmployeeId(), request));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get Employee 360 details by ID")
    public ApiResponse<EmployeeDto> getById(@PathVariable Integer id) {
        return ApiResponse.ok(employeeService.getEmployeeById(id));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('EMPLOYEE_CREATE')")
    @Operation(summary = "Onboard new employee with user account and annual leave balances")
    public ApiResponse<EmployeeDto> create(@Valid @RequestBody CreateEmployeeRequest request) {
        return ApiResponse.ok("Employee onboarded successfully", employeeService.createEmployee(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('EMPLOYEE_UPDATE')")
    @Operation(summary = "Update employee details with manager hierarchy cycle guard")
    public ApiResponse<EmployeeDto> update(
            @PathVariable Integer id,
            @Valid @RequestBody UpdateEmployeeRequest request
    ) {
        return ApiResponse.ok("Employee updated", employeeService.updateEmployee(id, request));
    }
}
