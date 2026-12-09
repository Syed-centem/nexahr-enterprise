package com.nexahr.enterprise.payroll.repository;

import com.nexahr.enterprise.payroll.entity.EmployeeSalary;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface EmployeeSalaryRepository extends JpaRepository<EmployeeSalary, Integer> {

    @Query("""
            SELECT es FROM EmployeeSalary es
            JOIN FETCH es.employee e
            JOIN FETCH e.department
            JOIN FETCH e.designation
            WHERE e.employeeId = :employeeId
            """)
    Optional<EmployeeSalary> findByEmployeeIdWithEmployee(@Param("employeeId") Integer employeeId);

    @Query("""
            SELECT es FROM EmployeeSalary es
            JOIN FETCH es.employee e
            JOIN FETCH e.department
            JOIN FETCH e.designation
            ORDER BY e.employeeId ASC
            """)
    List<EmployeeSalary> findAllWithEmployees();
}
