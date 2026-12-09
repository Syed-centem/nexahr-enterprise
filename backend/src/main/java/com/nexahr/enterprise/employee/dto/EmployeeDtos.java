package com.nexahr.enterprise.employee.dto;

import com.nexahr.enterprise.employee.entity.EmployeeStatus;
import com.nexahr.enterprise.employee.entity.EmploymentType;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.List;

public class EmployeeDtos {

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class EmployeeDto {
        private Integer employeeId;
        private String employeeCode;
        private String firstName;
        private String lastName;
        private String fullName;
        private String email;
        private String phone;
        private Integer departmentId;
        private String departmentName;
        private Integer designationId;
        private String designationName;
        private Integer locationId;
        private String locationName;
        private Integer shiftId;
        private String shiftName;
        private Integer managerId;
        private String managerName;
        private EmploymentType employmentType;
        private LocalDate joiningDate;
        private EmployeeStatus status;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class OrgChartNodeDto {
        private Integer employeeId;
        private String employeeCode;
        private String fullName;
        private String departmentName;
        private String designationName;
        private String locationName;
        private EmployeeStatus status;
        private Integer managerId;
        private List<OrgChartNodeDto> directReports;
    }

    @Data
    public static class CreateEmployeeRequest {
        @NotBlank(message = "Employee code is required")
        @Size(max = 30)
        private String employeeCode;

        @NotBlank(message = "First name is required")
        @Size(max = 100)
        private String firstName;

        @NotBlank(message = "Last name is required")
        @Size(max = 100)
        private String lastName;

        @NotBlank(message = "Email is required")
        @Email(message = "Valid corporate email is required")
        private String email;

        @NotBlank(message = "Phone is required")
        @Size(max = 20)
        private String phone;

        @NotNull(message = "Department is required")
        private Integer departmentId;

        @NotNull(message = "Designation is required")
        private Integer designationId;

        @NotNull(message = "Office location is required")
        private Integer locationId;

        @NotNull(message = "Shift is required")
        private Integer shiftId;

        private Integer managerId;

        @NotNull(message = "Employment type is required")
        private EmploymentType employmentType;

        @NotNull(message = "Joining date is required")
        private LocalDate joiningDate;

        private String initialRole = "EMPLOYEE";
        private String initialPassword;
    }

    @Data
    public static class UpdateEmployeeRequest {
        @NotBlank(message = "First name is required")
        @Size(max = 100)
        private String firstName;

        @NotBlank(message = "Last name is required")
        @Size(max = 100)
        private String lastName;

        @NotBlank(message = "Phone is required")
        @Size(max = 20)
        private String phone;

        @NotNull(message = "Department is required")
        private Integer departmentId;

        @NotNull(message = "Designation is required")
        private Integer designationId;

        @NotNull(message = "Office location is required")
        private Integer locationId;

        @NotNull(message = "Shift is required")
        private Integer shiftId;

        private Integer managerId;

        @NotNull(message = "Employment type is required")
        private EmploymentType employmentType;

        @NotNull(message = "Status is required")
        private EmployeeStatus status;
    }

    @Data
    public static class UpdateSelfProfileRequest {
        @NotBlank(message = "First name is required")
        @Size(max = 100)
        private String firstName;

        @NotBlank(message = "Last name is required")
        @Size(max = 100)
        private String lastName;

        @NotBlank(message = "Phone is required")
        @Size(max = 20)
        private String phone;
    }
}
