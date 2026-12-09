package com.nexahr.enterprise.payroll.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

public class DashboardDtos {

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class DepartmentHeadcountDto {
        private String departmentName;
        private long count;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class AttendanceChartPointDto {
        private String date;
        private long presentCount;
        private long lateCount;
        private long onLeaveCount;
        private long overtimeMinutes;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class PayrollBreakdownDto {
        private String category;
        private BigDecimal amount;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class DashboardSummaryDto {
        private long totalActiveEmployees;
        private double attendanceRatePercent;
        private BigDecimal leaveBalanceRemaining;
        private long pendingTeamApprovals;
        private BigDecimal monthlyPayrollOutflow;
        private String latestPayrollMonth;
        private List<DepartmentHeadcountDto> departmentHeadcounts;
        private List<AttendanceChartPointDto> attendanceSeries;
        private List<PayrollBreakdownDto> payrollBreakdown;
    }
}
