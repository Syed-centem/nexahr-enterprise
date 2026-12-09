package com.nexahr.enterprise.organization.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

public class OrganizationDtos {

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class DepartmentDto {
        private Integer departmentId;
        private String departmentName;
    }

    @Data
    public static class CreateDepartmentRequest {
        @NotBlank(message = "Department name is required")
        @Size(max = 100)
        private String departmentName;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class DesignationDto {
        private Integer designationId;
        private String designationName;
    }

    @Data
    public static class CreateDesignationRequest {
        @NotBlank(message = "Designation name is required")
        @Size(max = 100)
        private String designationName;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class OfficeLocationDto {
        private Integer locationId;
        private String locationName;
        private String address;
    }

    @Data
    public static class CreateOfficeLocationRequest {
        @NotBlank(message = "Location name is required")
        @Size(max = 100)
        private String locationName;

        @NotBlank(message = "Address is required")
        @Size(max = 255)
        private String address;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class OrganizationSummaryDto {
        private java.util.List<DepartmentDto> departments;
        private java.util.List<DesignationDto> designations;
        private java.util.List<OfficeLocationDto> locations;
    }
}
