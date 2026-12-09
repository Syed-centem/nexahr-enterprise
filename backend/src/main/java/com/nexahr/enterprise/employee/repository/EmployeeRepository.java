package com.nexahr.enterprise.employee.repository;

import com.nexahr.enterprise.employee.entity.Employee;
import com.nexahr.enterprise.employee.entity.EmployeeStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface EmployeeRepository extends JpaRepository<Employee, Integer>, JpaSpecificationExecutor<Employee> {

    @Override
    @EntityGraph(attributePaths = {"department", "designation", "location", "shift", "manager"})
    Page<Employee> findAll(Specification<Employee> spec, Pageable pageable);

    @Query("""
            SELECT e FROM Employee e
            JOIN FETCH e.department
            JOIN FETCH e.designation
            JOIN FETCH e.location
            JOIN FETCH e.shift
            LEFT JOIN FETCH e.manager
            WHERE e.employeeId = :id
            """)
    Optional<Employee> findByIdWithDetails(@Param("id") Integer id);

    @Query("""
            SELECT e FROM Employee e
            JOIN FETCH e.department
            JOIN FETCH e.designation
            JOIN FETCH e.location
            JOIN FETCH e.shift
            LEFT JOIN FETCH e.manager
            ORDER BY e.employeeId ASC
            """)
    List<Employee> findAllWithDetails();

    @Query("""
            SELECT e FROM Employee e
            JOIN FETCH e.department
            JOIN FETCH e.designation
            JOIN FETCH e.location
            JOIN FETCH e.shift
            WHERE e.manager.employeeId = :managerId
            ORDER BY e.employeeId ASC
            """)
    List<Employee> findByManagerIdWithDetails(@Param("managerId") Integer managerId);

    boolean existsByEmployeeCode(String employeeCode);

    long countByStatus(EmployeeStatus status);
}
