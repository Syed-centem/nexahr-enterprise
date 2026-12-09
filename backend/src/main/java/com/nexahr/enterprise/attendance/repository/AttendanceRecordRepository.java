package com.nexahr.enterprise.attendance.repository;

import com.nexahr.enterprise.attendance.entity.AttendanceRecord;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface AttendanceRecordRepository extends JpaRepository<AttendanceRecord, Integer> {

    Optional<AttendanceRecord> findByEmployeeEmployeeIdAndAttendanceDate(Integer employeeId, LocalDate attendanceDate);

    @Query("""
            SELECT a FROM AttendanceRecord a
            JOIN FETCH a.employee e
            JOIN FETCH e.department
            WHERE (:employeeId IS NULL OR e.employeeId = :employeeId)
              AND (:startDate IS NULL OR a.attendanceDate >= :startDate)
              AND (:endDate IS NULL OR a.attendanceDate <= :endDate)
            ORDER BY a.attendanceDate DESC, e.employeeId ASC
            """)
    List<AttendanceRecord> findFiltered(
            @Param("employeeId") Integer employeeId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );

    @Query(value = """
            SELECT a FROM AttendanceRecord a
            JOIN FETCH a.employee e
            JOIN FETCH e.department
            WHERE (:employeeId IS NULL OR e.employeeId = :employeeId)
              AND (:startDate IS NULL OR a.attendanceDate >= :startDate)
              AND (:endDate IS NULL OR a.attendanceDate <= :endDate)
            """,
            countQuery = """
            SELECT COUNT(a) FROM AttendanceRecord a
            WHERE (:employeeId IS NULL OR a.employee.employeeId = :employeeId)
              AND (:startDate IS NULL OR a.attendanceDate >= :startDate)
              AND (:endDate IS NULL OR a.attendanceDate <= :endDate)
            """)
    Page<AttendanceRecord> findPagedFiltered(
            @Param("employeeId") Integer employeeId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate,
            Pageable pageable
    );

    @Query("""
            SELECT COALESCE(SUM(a.overtimeMinutes), 0)
            FROM AttendanceRecord a
            WHERE a.employee.employeeId = :employeeId
              AND a.attendanceDate BETWEEN :startDate AND :endDate
            """)
    Integer sumOvertimeMinutes(
            @Param("employeeId") Integer employeeId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );
}
