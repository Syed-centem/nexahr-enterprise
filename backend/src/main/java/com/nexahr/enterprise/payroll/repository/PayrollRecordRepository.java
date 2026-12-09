package com.nexahr.enterprise.payroll.repository;

import com.nexahr.enterprise.payroll.entity.PayrollRecord;
import com.nexahr.enterprise.payroll.entity.PayrollStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface PayrollRecordRepository extends JpaRepository<PayrollRecord, Integer> {

    Optional<PayrollRecord> findByEmployeeEmployeeIdAndPayrollMonth(Integer employeeId, LocalDate payrollMonth);

    @Query("""
            SELECT pr FROM PayrollRecord pr
            JOIN FETCH pr.employee e
            JOIN FETCH e.department
            JOIN FETCH e.designation
            JOIN FETCH e.location
            WHERE pr.payrollId = :id
            """)
    Optional<PayrollRecord> findByIdWithDetails(@Param("id") Integer id);

    @Query(value = """
            SELECT pr FROM PayrollRecord pr
            JOIN FETCH pr.employee e
            JOIN FETCH e.department
            JOIN FETCH e.designation
            JOIN FETCH e.location
            WHERE (:employeeId IS NULL OR e.employeeId = :employeeId)
              AND (:payrollMonth IS NULL OR pr.payrollMonth = :payrollMonth)
              AND (:status IS NULL OR pr.status = :status)
            """,
            countQuery = """
            SELECT COUNT(pr) FROM PayrollRecord pr
            WHERE (:employeeId IS NULL OR pr.employee.employeeId = :employeeId)
              AND (:payrollMonth IS NULL OR pr.payrollMonth = :payrollMonth)
              AND (:status IS NULL OR pr.status = :status)
            """)
    Page<PayrollRecord> findPagedFiltered(
            @Param("employeeId") Integer employeeId,
            @Param("payrollMonth") LocalDate payrollMonth,
            @Param("status") PayrollStatus status,
            Pageable pageable
    );

    @Query("""
            SELECT pr FROM PayrollRecord pr
            JOIN FETCH pr.employee e
            JOIN FETCH e.department
            WHERE pr.payrollMonth = :payrollMonth
            ORDER BY e.employeeId ASC
            """)
    List<PayrollRecord> findAllByMonthWithEmployee(@Param("payrollMonth") LocalDate payrollMonth);
}
