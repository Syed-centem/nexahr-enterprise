package com.nexahr.enterprise.attendance.dto;

import com.nexahr.enterprise.attendance.entity.AttendanceStatus;
import com.nexahr.enterprise.attendance.entity.TimesheetStatus;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;

public class AttendanceDtos {

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class ShiftDto {
        private Integer shiftId;
        private String shiftName;
        private LocalTime startTime;
        private LocalTime endTime;
        private Integer graceMinutes;
    }

    @Data
    public static class CreateShiftRequest {
        @NotBlank(message = "Shift name is required")
        @Size(max = 100)
        private String shiftName;

        @NotNull(message = "Start time is required")
        private LocalTime startTime;

        @NotNull(message = "End time is required")
        private LocalTime endTime;

        @Min(0)
        @Max(120)
        private Integer graceMinutes = 10;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class AttendanceRecordDto {
        private Integer attendanceId;
        private Integer employeeId;
        private String employeeCode;
        private String employeeName;
        private String departmentName;
        private LocalDate attendanceDate;
        private Instant checkIn;
        private Instant checkOut;
        private AttendanceStatus status;
        private Integer overtimeMinutes;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class TodayAttendanceStatusDto {
        private LocalDate date;
        private ShiftDto shift;
        private AttendanceRecordDto record;
        private boolean checkedIn;
        private boolean checkedOut;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class TimesheetDto {
        private Integer timesheetId;
        private Integer employeeId;
        private String employeeCode;
        private String employeeName;
        private String departmentName;
        private LocalDate workDate;
        private String taskDescription;
        private BigDecimal hoursWorked;
        private TimesheetStatus status;
        private Integer reviewedById;
        private String reviewedByName;
        private Instant createdAt;
    }

    @Data
    public static class SubmitTimesheetRequest {
        @NotNull(message = "Work date is required")
        private LocalDate workDate;

        @NotBlank(message = "Task description is required")
        @Size(max = 500)
        private String taskDescription;

        @NotNull(message = "Hours worked is required")
        @DecimalMin(value = "0.25", message = "Hours worked must be at least 0.25")
        @DecimalMax(value = "24.00", message = "Hours worked cannot exceed 24")
        private BigDecimal hoursWorked;
    }

    @Data
    public static class ReviewTimesheetRequest {
        @NotNull(message = "Decision (approved true/false) is required")
        private Boolean approved;
    }
}
