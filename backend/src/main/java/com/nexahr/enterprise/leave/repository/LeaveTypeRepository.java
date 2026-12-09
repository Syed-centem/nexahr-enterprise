package com.nexahr.enterprise.leave.repository;

import com.nexahr.enterprise.leave.entity.LeaveType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface LeaveTypeRepository extends JpaRepository<LeaveType, Integer> {
    Optional<LeaveType> findByLeaveNameIgnoreCase(String leaveName);
}
