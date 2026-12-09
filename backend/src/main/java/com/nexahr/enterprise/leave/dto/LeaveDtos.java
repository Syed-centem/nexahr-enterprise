package com.nexahr.enterprise.leave.dto;

import com.nexahr.enterprise.leave.entity.LeaveStatus;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

public class LeaveDtos {

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class LeaveTypeDto {
        private Integer leaveTypeId;
        private String leaveName;
        private BigDecimal daysPerYear;
        private Boolean isPaid;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class LeaveBalanceDto {
        private Integer balanceId;
        private Integer employeeId;
        private Integer leaveTypeId;
        private String leaveName;
        private Boolean isPaid;
        private Integer balanceYear;
        private BigDecimal allocatedDays;
        private BigDecimal usedDays;
        private BigDecimal remainingDays;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class LeaveRequestDto {
        private Integer leaveRequestId;
        private Integer employeeId;
        private String employeeCode;
        private String employeeName;
        private String departmentName;
        private Integer leaveTypeId;
        private String leaveName;
        private Boolean isPaid;
        private LocalDate startDate;
        private LocalDate endDate;
        private BigDecimal totalDays;
        private String reason;
        private LeaveStatus status;
        private Integer reviewedById;
        private String reviewedByName;
        private Instant createdAt;
    }

    @Data
    public static class ApplyLeaveRequest {
        @NotNull(message = "Leave type is required")
        private Integer leaveTypeId;

        @NotNull(message = "Start date is required")
        private LocalDate startDate;

        @NotNull(message = "End date is required")
        private LocalDate endDate;

        private Boolean halfDay = false;

        @NotBlank(message = "Reason is required")
        @Size(max = 500)
        private String reason;
    }

    @Data
    public static class ReviewLeaveRequest {
        @NotNull(message = "Approval decision is required")
        private Boolean approved;
    }
}
