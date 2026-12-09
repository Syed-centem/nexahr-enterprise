package com.nexahr.enterprise.payroll.controller;

import com.nexahr.enterprise.common.dto.ApiResponse;
import com.nexahr.enterprise.common.dto.PagedResponse;
import com.nexahr.enterprise.identity.security.CurrentUser;
import com.nexahr.enterprise.identity.security.UserPrincipal;
import com.nexahr.enterprise.payroll.dto.PayrollDtos.*;
import com.nexahr.enterprise.payroll.entity.PayrollStatus;
import com.nexahr.enterprise.payroll.service.PayrollService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/payroll")
@RequiredArgsConstructor
@Tag(name = "6. Payroll & Compensation", description = "Salary structures, BigDecimal payroll generation, inline draft adjustments, and payslips")
public class PayrollController {

    private final PayrollService payrollService;

    @GetMapping("/salaries")
    @PreAuthorize("hasAuthority('SALARY_MANAGE')")
    @Operation(summary = "List salary structures for all employees")
    public ApiResponse<List<EmployeeSalaryDto>> listSalaries() {
        return ApiResponse.ok(payrollService.getAllSalaries());
    }

    @GetMapping("/salaries/my")
    @Operation(summary = "Get authenticated employee's own salary structure")
    public ApiResponse<EmployeeSalaryDto> mySalary(@CurrentUser UserPrincipal principal) {
        return ApiResponse.ok(payrollService.getEmployeeSalary(principal.getEmployeeId()));
    }

    @GetMapping("/salaries/{employeeId}")
    @PreAuthorize("hasAuthority('SALARY_MANAGE')")
    @Operation(summary = "Get salary structure for a specific employee")
    public ApiResponse<EmployeeSalaryDto> getEmployeeSalary(@PathVariable Integer employeeId) {
        return ApiResponse.ok(payrollService.getEmployeeSalary(employeeId));
    }

    @PutMapping("/salaries/{employeeId}")
    @PreAuthorize("hasAuthority('SALARY_MANAGE')")
    @Operation(summary = "Create or update an employee's compensation structure")
    public ApiResponse<EmployeeSalaryDto> upsertSalary(
            @PathVariable Integer employeeId,
            @Valid @RequestBody UpsertSalaryRequest request
    ) {
        return ApiResponse.ok("Salary structure saved", payrollService.upsertSalary(employeeId, request));
    }

    @PostMapping("/generate")
    @PreAuthorize("hasAuthority('SALARY_MANAGE')")
    @Operation(summary = "Generate monthly payroll snapshot from salaries, overtime, and unpaid leaves")
    public ApiResponse<GeneratePayrollResultDto> generate(@Valid @RequestBody GeneratePayrollRequest request) {
        return ApiResponse.ok("Monthly payroll generated",
                payrollService.generateMonthlyPayroll(request.getYear(), request.getMonth()));
    }

    @GetMapping("/my")
    @Operation(summary = "List authenticated employee's payslips")
    public ApiResponse<PagedResponse<PayrollRecordDto>> myPayslips(
            @CurrentUser UserPrincipal principal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ApiResponse.ok(payrollService.listPayroll(principal.getEmployeeId(), null, null, page, size));
    }

    @GetMapping
    @PreAuthorize("hasAuthority('SALARY_MANAGE')")
    @Operation(summary = "List all payroll records with optional month and status filters")
    public ApiResponse<PagedResponse<PayrollRecordDto>> listAll(
            @RequestParam(required = false) Integer employeeId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate payrollMonth,
            @RequestParam(required = false) PayrollStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "30") int size
    ) {
        return ApiResponse.ok(payrollService.listPayroll(employeeId, payrollMonth, status, page, size));
    }

    @GetMapping("/{payrollId}")
    @Operation(summary = "Get single payroll record / payslip details")
    public ApiResponse<PayrollRecordDto> getById(
            @PathVariable Integer payrollId,
            @CurrentUser UserPrincipal principal
    ) {
        boolean canManage = principal.getPermissions().contains("SALARY_MANAGE");
        return ApiResponse.ok(payrollService.getPayrollById(payrollId, principal.getEmployeeId(), canManage));
    }

    @PatchMapping("/{payrollId}/adjustments")
    @PreAuthorize("hasAuthority('SALARY_MANAGE')")
    @Operation(summary = "Inline edit incentives, tax, and loans on a DRAFT payroll record")
    public ApiResponse<PayrollRecordDto> updateAdjustments(
            @PathVariable Integer payrollId,
            @Valid @RequestBody UpdatePayrollAdjustmentsRequest request
    ) {
        return ApiResponse.ok("Payroll adjustments saved", payrollService.updateAdjustments(payrollId, request));
    }

    @PatchMapping("/{payrollId}/status")
    @PreAuthorize("hasAuthority('SALARY_MANAGE')")
    @Operation(summary = "Transition payroll status (DRAFT -> PROCESSED -> PAID)")
    public ApiResponse<PayrollRecordDto> transitionStatus(
            @PathVariable Integer payrollId,
            @Valid @RequestBody TransitionPayrollStatusRequest request
    ) {
        return ApiResponse.ok("Payroll status updated", payrollService.transitionStatus(payrollId, request.getStatus()));
    }
}
