package com.nexahr.enterprise.organization.repository;

import com.nexahr.enterprise.organization.entity.Designation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface DesignationRepository extends JpaRepository<Designation, Integer> {
    Optional<Designation> findByDesignationNameIgnoreCase(String name);
    boolean existsByDesignationNameIgnoreCase(String name);
}
