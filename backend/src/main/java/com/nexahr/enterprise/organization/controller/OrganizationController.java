package com.nexahr.enterprise.organization.controller;

import com.nexahr.enterprise.common.dto.ApiResponse;
import com.nexahr.enterprise.organization.dto.OrganizationDtos.*;
import com.nexahr.enterprise.organization.service.OrganizationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/organization")
@RequiredArgsConstructor
@Tag(name = "3. Organization Management", description = "Departments, designations, and office locations")
public class OrganizationController {

    private final OrganizationService organizationService;

    @GetMapping("/summary")
    @Operation(summary = "Get all departments, designations, and office locations")
    public ApiResponse<OrganizationSummaryDto> summary() {
        return ApiResponse.ok(organizationService.getSummary());
    }

    @GetMapping("/departments")
    public ApiResponse<List<DepartmentDto>> getDepartments() {
        return ApiResponse.ok(organizationService.getDepartments());
    }

    @PostMapping("/departments")
    @PreAuthorize("hasAnyAuthority('EMPLOYEE_CREATE', 'ROLE_MANAGE')")
    public ApiResponse<DepartmentDto> createDepartment(@Valid @RequestBody CreateDepartmentRequest request) {
        return ApiResponse.ok("Department created", organizationService.createDepartment(request));
    }

    @GetMapping("/designations")
    public ApiResponse<List<DesignationDto>> getDesignations() {
        return ApiResponse.ok(organizationService.getDesignations());
    }

    @PostMapping("/designations")
    @PreAuthorize("hasAnyAuthority('EMPLOYEE_CREATE', 'ROLE_MANAGE')")
    public ApiResponse<DesignationDto> createDesignation(@Valid @RequestBody CreateDesignationRequest request) {
        return ApiResponse.ok("Designation created", organizationService.createDesignation(request));
    }

    @GetMapping("/locations")
    public ApiResponse<List<OfficeLocationDto>> getLocations() {
        return ApiResponse.ok(organizationService.getLocations());
    }

    @PostMapping("/locations")
    @PreAuthorize("hasAnyAuthority('EMPLOYEE_CREATE', 'ROLE_MANAGE')")
    public ApiResponse<OfficeLocationDto> createLocation(@Valid @RequestBody CreateOfficeLocationRequest request) {
        return ApiResponse.ok("Office location created", organizationService.createLocation(request));
    }
}
