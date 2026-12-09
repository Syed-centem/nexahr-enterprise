package com.nexahr.enterprise.attendance.repository;

import com.nexahr.enterprise.attendance.entity.Shift;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ShiftRepository extends JpaRepository<Shift, Integer> {
    Optional<Shift> findByShiftNameIgnoreCase(String shiftName);
    boolean existsByShiftNameIgnoreCase(String shiftName);
}
