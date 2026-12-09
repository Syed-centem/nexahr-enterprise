package com.nexahr.enterprise.attendance.repository;

import com.nexahr.enterprise.attendance.entity.Timesheet;
import com.nexahr.enterprise.attendance.entity.TimesheetStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface TimesheetRepository extends JpaRepository<Timesheet, Integer> {

    @Query("""
            SELECT t FROM Timesheet t
            JOIN FETCH t.employee e
            LEFT JOIN FETCH e.manager
            LEFT JOIN FETCH t.reviewedBy
            WHERE t.timesheetId = :id
            """)
    Optional<Timesheet> findByIdWithEmployeeAndManager(@Param("id") Integer id);

    @Query("""
            SELECT t FROM Timesheet t
            JOIN FETCH t.employee e
            JOIN FETCH e.department
            LEFT JOIN FETCH t.reviewedBy
            WHERE (:employeeId IS NULL OR e.employeeId = :employeeId)
              AND (:status IS NULL OR t.status = :status)
            ORDER BY t.workDate DESC, t.timesheetId DESC
            """)
    List<Timesheet> findFiltered(@Param("employeeId") Integer employeeId, @Param("status") TimesheetStatus status);

    @Query("""
            SELECT t FROM Timesheet t
            JOIN FETCH t.employee e
            JOIN FETCH e.department
            LEFT JOIN FETCH t.reviewedBy
            WHERE e.manager.employeeId = :managerId
              AND (:status IS NULL OR t.status = :status)
            ORDER BY t.workDate DESC, t.timesheetId DESC
            """)
    List<Timesheet> findTeamTimesheets(@Param("managerId") Integer managerId, @Param("status") TimesheetStatus status);
}
