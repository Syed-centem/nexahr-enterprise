package com.nexahr.enterprise.payroll.dto;

import com.nexahr.enterprise.payroll.entity.PayrollStatus;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

public class PayrollDtos {

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class EmployeeSalaryDto {
        private Integer salaryId;
        private Integer employeeId;
        private String employeeCode;
        private String employeeName;
        private String departmentName;
        private String designationName;
        private BigDecimal basicSalary;
        private BigDecimal houseAllowance;
        private BigDecimal travelAllowance;
        private BigDecimal pfDeduction;
        private BigDecimal insuranceDeduction;
        private BigDecimal monthlyGrossBase;
        private BigDecimal monthlyNetEstimate;
    }

    @Data
    public static class UpsertSalaryRequest {
        @NotNull @DecimalMin("0.00")
        private BigDecimal basicSalary;
        @NotNull @DecimalMin("0.00")
        private BigDecimal houseAllowance;
        @NotNull @DecimalMin("0.00")
        private BigDecimal travelAllowance;
        @NotNull @DecimalMin("0.00")
        private BigDecimal pfDeduction;
        @NotNull @DecimalMin("0.00")
        private BigDecimal insuranceDeduction;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class PayrollRecordDto {
        private Integer payrollId;
        private Integer employeeId;
        private String employeeCode;
        private String employeeName;
        private String departmentName;
        private String designationName;
        private String locationName;
        private LocalDate payrollMonth;
        private BigDecimal basicSalary;
        private BigDecimal allowanceAmount;
        private BigDecimal incentiveAmount;
        private BigDecimal overtimeAmount;
        private BigDecimal taxAmount;
        private BigDecimal pfAmount;
        private BigDecimal insuranceAmount;
        private BigDecimal loanAmount;
        private BigDecimal unpaidLeaveAmount;
        private BigDecimal grossSalary;
        private BigDecimal totalDeductions;
        private BigDecimal netSalary;
        private PayrollStatus status;
        private Instant paidAt;
        private Instant createdAt;
    }

    @Data
    public static class GeneratePayrollRequest {
        @NotNull(message = "Payroll year is required")
        @Min(2020) @Max(2100)
        private Integer year;

        @NotNull(message = "Payroll month (1-12) is required")
        @Min(1) @Max(12)
        private Integer month;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class GeneratePayrollResultDto {
        private LocalDate payrollMonth;
        private int generatedCount;
        private int skippedExistingCount;
    }

    @Data
    public static class UpdatePayrollAdjustmentsRequest {
        @NotNull @DecimalMin("0.00")
        private BigDecimal incentiveAmount;
        @NotNull @DecimalMin("0.00")
        private BigDecimal taxAmount;
        @NotNull @DecimalMin("0.00")
        private BigDecimal loanAmount;
    }

    @Data
    public static class TransitionPayrollStatusRequest {
        @NotNull(message = "Target status is required")
        private PayrollStatus status;
    }
}
