package com.nexahr.enterprise.organization.repository;

import com.nexahr.enterprise.organization.entity.OfficeLocation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface OfficeLocationRepository extends JpaRepository<OfficeLocation, Integer> {
    Optional<OfficeLocation> findByLocationNameIgnoreCase(String name);
    boolean existsByLocationNameIgnoreCase(String name);
}
