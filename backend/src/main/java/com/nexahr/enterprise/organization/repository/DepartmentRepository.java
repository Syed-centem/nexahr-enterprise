package com.nexahr.enterprise.organization.repository;

import com.nexahr.enterprise.organization.entity.Department;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface DepartmentRepository extends JpaRepository<Department, Integer> {
    Optional<Department> findByDepartmentNameIgnoreCase(String name);
    boolean existsByDepartmentNameIgnoreCase(String name);
}
