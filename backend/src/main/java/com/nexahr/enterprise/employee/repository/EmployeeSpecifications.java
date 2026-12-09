package com.nexahr.enterprise.employee.repository;

import com.nexahr.enterprise.employee.entity.Employee;
import com.nexahr.enterprise.employee.entity.EmployeeStatus;
import com.nexahr.enterprise.employee.entity.EmploymentType;
import org.springframework.data.jpa.domain.Specification;

public final class EmployeeSpecifications {
    private EmployeeSpecifications() {}

    public static Specification<Employee> withFilters(
            String search,
            Integer departmentId,
            Integer locationId,
            EmployeeStatus status,
            EmploymentType employmentType,
            Integer managerId
    ) {
        return (root, query, cb) -> {
            var predicates = cb.conjunction();
            if (search != null && !search.isBlank()) {
                String pattern = "%" + search.trim().toLowerCase() + "%";
                predicates = cb.and(predicates, cb.or(
                        cb.like(cb.lower(root.get("firstName")), pattern),
                        cb.like(cb.lower(root.get("lastName")), pattern),
                        cb.like(cb.lower(root.get("employeeCode")), pattern),
                        cb.like(cb.lower(root.get("phone")), pattern)
                ));
            }
            if (departmentId != null) {
                predicates = cb.and(predicates, cb.equal(root.get("department").get("departmentId"), departmentId));
            }
            if (locationId != null) {
                predicates = cb.and(predicates, cb.equal(root.get("location").get("locationId"), locationId));
            }
            if (status != null) {
                predicates = cb.and(predicates, cb.equal(root.get("status"), status));
            }
            if (employmentType != null) {
                predicates = cb.and(predicates, cb.equal(root.get("employmentType"), employmentType));
            }
            if (managerId != null) {
                predicates = cb.and(predicates, cb.equal(root.get("manager").get("employeeId"), managerId));
            }
            return predicates;
        };
    }
}
