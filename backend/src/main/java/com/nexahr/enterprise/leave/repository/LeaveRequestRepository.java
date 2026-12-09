package com.nexahr.enterprise.leave.repository;

import com.nexahr.enterprise.leave.entity.LeaveRequest;
import com.nexahr.enterprise.leave.entity.LeaveStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface LeaveRequestRepository extends JpaRepository<LeaveRequest, Integer> {

    @Query("""
            SELECT lr FROM LeaveRequest lr
            JOIN FETCH lr.employee e
            JOIN FETCH e.department
            LEFT JOIN FETCH e.manager
            JOIN FETCH lr.leaveType
            LEFT JOIN FETCH lr.reviewedBy
            WHERE lr.leaveRequestId = :id
            """)
    Optional<LeaveRequest> findByIdWithDetails(@Param("id") Integer id);

    @Query(value = """
            SELECT lr FROM LeaveRequest lr
            JOIN FETCH lr.employee e
            JOIN FETCH e.department
            JOIN FETCH lr.leaveType
            LEFT JOIN FETCH lr.reviewedBy
            WHERE (:employeeId IS NULL OR e.employeeId = :employeeId)
              AND (:status IS NULL OR lr.status = :status)
            """,
            countQuery = """
            SELECT COUNT(lr) FROM LeaveRequest lr
            WHERE (:employeeId IS NULL OR lr.employee.employeeId = :employeeId)
              AND (:status IS NULL OR lr.status = :status)
            """)
    Page<LeaveRequest> findPagedFiltered(
            @Param("employeeId") Integer employeeId,
            @Param("status") LeaveStatus status,
            Pageable pageable
    );

    @Query("""
            SELECT lr FROM LeaveRequest lr
            JOIN FETCH lr.employee e
            JOIN FETCH e.department
            JOIN FETCH lr.leaveType
            LEFT JOIN FETCH lr.reviewedBy
            WHERE e.manager.employeeId = :managerId
              AND (:status IS NULL OR lr.status = :status)
            ORDER BY lr.createdAt DESC
            """)
    List<LeaveRequest> findTeamRequests(@Param("managerId") Integer managerId, @Param("status") LeaveStatus status);

    @Query("""
            SELECT lr FROM LeaveRequest lr
            JOIN FETCH lr.leaveType lt
            WHERE lr.employee.employeeId = :employeeId
              AND lr.status = 'APPROVED'
              AND lt.isPaid = false
              AND lr.startDate <= :monthEnd
              AND lr.endDate >= :monthStart
            """)
    List<LeaveRequest> findApprovedUnpaidLeavesOverlapping(
            @Param("employeeId") Integer employeeId,
            @Param("monthStart") LocalDate monthStart,
            @Param("monthEnd") LocalDate monthEnd
    );

    @Query("""
            SELECT COUNT(lr) > 0 FROM LeaveRequest lr
            WHERE lr.employee.employeeId = :employeeId
              AND lr.status IN ('PENDING', 'APPROVED')
              AND lr.startDate <= :endDate
              AND lr.endDate >= :startDate
            """)
    boolean existsOverlappingActiveRequest(
            @Param("employeeId") Integer employeeId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );
}
