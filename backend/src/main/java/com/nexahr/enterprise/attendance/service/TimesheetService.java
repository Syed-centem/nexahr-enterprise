package com.nexahr.enterprise.attendance.service;

import com.nexahr.enterprise.attendance.dto.AttendanceDtos.*;
import com.nexahr.enterprise.attendance.entity.Timesheet;
import com.nexahr.enterprise.attendance.entity.TimesheetStatus;
import com.nexahr.enterprise.attendance.repository.TimesheetRepository;
import com.nexahr.enterprise.common.exception.BusinessRuleException;
import com.nexahr.enterprise.common.exception.ForbiddenActionException;
import com.nexahr.enterprise.common.exception.ResourceNotFoundException;
import com.nexahr.enterprise.employee.entity.Employee;
import com.nexahr.enterprise.employee.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TimesheetService {

    private final TimesheetRepository timesheetRepository;
    private final EmployeeRepository employeeRepository;

    @Transactional
    public TimesheetDto submitTimesheet(Integer employeeId, SubmitTimesheetRequest req) {
        Employee emp = employeeRepository.findByIdWithDetails(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found: " + employeeId));

        Timesheet saved = timesheetRepository.save(Timesheet.builder()
                .employee(emp)
                .workDate(req.getWorkDate())
                .taskDescription(req.getTaskDescription().trim())
                .hoursWorked(req.getHoursWorked())
                .status(TimesheetStatus.SUBMITTED)
                .build());

        return toDto(saved);
    }

    @Transactional(readOnly = true)
    public List<TimesheetDto> getTimesheets(Integer employeeId, TimesheetStatus status) {
        return timesheetRepository.findFiltered(employeeId, status).stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<TimesheetDto> getTeamTimesheets(Integer managerId, TimesheetStatus status) {
        return timesheetRepository.findTeamTimesheets(managerId, status).stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public TimesheetDto reviewTimesheet(Integer timesheetId, Integer reviewerEmployeeId, boolean approved) {
        Timesheet ts = timesheetRepository.findByIdWithEmployeeAndManager(timesheetId)
                .orElseThrow(() -> new ResourceNotFoundException("Timesheet not found: " + timesheetId));

        Employee directManager = ts.getEmployee().getManager();
        if (directManager == null || !directManager.getEmployeeId().equals(reviewerEmployeeId)) {
            throw new ForbiddenActionException(
                    "Direct-Manager Authorization Violation: Only "
                            + (directManager != null ? directManager.getFullName() : "an assigned direct manager")
                            + " can review timesheets for " + ts.getEmployee().getFullName() + ".");
        }

        if (ts.getStatus() != TimesheetStatus.SUBMITTED) {
            throw new BusinessRuleException("Timesheet has already been " + ts.getStatus() + ".");
        }

        Employee reviewer = employeeRepository.findById(reviewerEmployeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Reviewer not found"));

        ts.setStatus(approved ? TimesheetStatus.APPROVED : TimesheetStatus.REJECTED);
        ts.setReviewedBy(reviewer);
        return toDto(timesheetRepository.save(ts));
    }

    private TimesheetDto toDto(Timesheet t) {
        return TimesheetDto.builder()
                .timesheetId(t.getTimesheetId())
                .employeeId(t.getEmployee().getEmployeeId())
                .employeeCode(t.getEmployee().getEmployeeCode())
                .employeeName(t.getEmployee().getFullName())
                .departmentName(t.getEmployee().getDepartment().getDepartmentName())
                .workDate(t.getWorkDate())
                .taskDescription(t.getTaskDescription())
                .hoursWorked(t.getHoursWorked())
                .status(t.getStatus())
                .reviewedById(t.getReviewedBy() != null ? t.getReviewedBy().getEmployeeId() : null)
                .reviewedByName(t.getReviewedBy() != null ? t.getReviewedBy().getFullName() : null)
                .createdAt(t.getCreatedAt())
                .build();
    }
}
