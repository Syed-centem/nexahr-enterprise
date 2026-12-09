package com.nexahr.enterprise.leave.repository;

import com.nexahr.enterprise.leave.entity.LeaveBalance;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface LeaveBalanceRepository extends JpaRepository<LeaveBalance, Integer> {

    @Query("""
            SELECT lb FROM LeaveBalance lb
            JOIN FETCH lb.leaveType
            WHERE lb.employee.employeeId = :employeeId
              AND lb.balanceYear = :year
            ORDER BY lb.leaveType.leaveTypeId ASC
            """)
    List<LeaveBalance> findByEmployeeAndYear(@Param("employeeId") Integer employeeId, @Param("year") Integer year);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT lb FROM LeaveBalance lb
            JOIN FETCH lb.leaveType
            WHERE lb.employee.employeeId = :employeeId
              AND lb.leaveType.leaveTypeId = :leaveTypeId
              AND lb.balanceYear = :year
            """)
    Optional<LeaveBalance> findForUpdate(
            @Param("employeeId") Integer employeeId,
            @Param("leaveTypeId") Integer leaveTypeId,
            @Param("year") Integer year
    );
}
