package com.nexahr.enterprise.leave.service;

import com.nexahr.enterprise.attendance.entity.AttendanceRecord;
import com.nexahr.enterprise.attendance.entity.AttendanceStatus;
import com.nexahr.enterprise.attendance.repository.AttendanceRecordRepository;
import com.nexahr.enterprise.common.dto.PagedResponse;
import com.nexahr.enterprise.common.exception.BusinessRuleException;
import com.nexahr.enterprise.common.exception.ForbiddenActionException;
import com.nexahr.enterprise.common.exception.ResourceNotFoundException;
import com.nexahr.enterprise.employee.entity.Employee;
import com.nexahr.enterprise.employee.repository.EmployeeRepository;
import com.nexahr.enterprise.leave.dto.LeaveDtos.*;
import com.nexahr.enterprise.leave.entity.*;
import com.nexahr.enterprise.leave.repository.LeaveBalanceRepository;
import com.nexahr.enterprise.leave.repository.LeaveRequestRepository;
import com.nexahr.enterprise.leave.repository.LeaveTypeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.Year;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
@RequiredArgsConstructor
public class LeaveService {

    private final LeaveTypeRepository leaveTypeRepository;
    private final LeaveBalanceRepository leaveBalanceRepository;
    private final LeaveRequestRepository leaveRequestRepository;
    private final EmployeeRepository employeeRepository;
    private final AttendanceRecordRepository attendanceRepository;

    @Transactional(readOnly = true)
    public List<LeaveTypeDto> getLeaveTypes() {
        return leaveTypeRepository.findAll(Sort.by("leaveTypeId")).stream()
                .map(lt -> LeaveTypeDto.builder()
                        .leaveTypeId(lt.getLeaveTypeId())
                        .leaveName(lt.getLeaveName())
                        .daysPerYear(lt.getDaysPerYear())
                        .isPaid(lt.getIsPaid())
                        .build())
                .toList();
    }

    @Transactional(readOnly = true)
    public List<LeaveBalanceDto> getBalances(Integer employeeId, Integer year) {
        int targetYear = year != null ? year : Year.now().getValue();
        return leaveBalanceRepository.findByEmployeeAndYear(employeeId, targetYear).stream()
                .map(lb -> {
                    BigDecimal remaining = lb.getLeaveType().getIsPaid()
                            ? lb.getAllocatedDays().subtract(lb.getUsedDays()).max(BigDecimal.ZERO)
                            : BigDecimal.ZERO;
                    return LeaveBalanceDto.builder()
                            .balanceId(lb.getBalanceId())
                            .employeeId(employeeId)
                            .leaveTypeId(lb.getLeaveType().getLeaveTypeId())
                            .leaveName(lb.getLeaveType().getLeaveName())
                            .isPaid(lb.getLeaveType().getIsPaid())
                            .balanceYear(lb.getBalanceYear())
                            .allocatedDays(lb.getAllocatedDays())
                            .usedDays(lb.getUsedDays())
                            .remainingDays(remaining)
                            .build();
                })
                .toList();
    }

    @Transactional
    public LeaveRequestDto applyLeave(Integer employeeId, ApplyLeaveRequest req) {
        if (req.getEndDate().isBefore(req.getStartDate())) {
            throw new BusinessRuleException("End date cannot be before start date.");
        }
        Employee emp = employeeRepository.findByIdWithDetails(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found: " + employeeId));
        LeaveType leaveType = leaveTypeRepository.findById(req.getLeaveTypeId())
                .orElseThrow(() -> new ResourceNotFoundException("Leave type not found: " + req.getLeaveTypeId()));

        if (leaveRequestRepository.existsOverlappingActiveRequest(employeeId, req.getStartDate(), req.getEndDate())) {
            throw new BusinessRuleException("An active or pending leave request already overlaps with these dates.");
        }

        long calendarDays = ChronoUnit.DAYS.between(req.getStartDate(), req.getEndDate()) + 1;
        BigDecimal totalDays = (Boolean.TRUE.equals(req.getHalfDay()) && calendarDays == 1)
                ? new BigDecimal("0.50")
                : BigDecimal.valueOf(calendarDays).setScale(2);

        if (Boolean.TRUE.equals(leaveType.getIsPaid())) {
            int year = req.getStartDate().getYear();
            LeaveBalance balance = leaveBalanceRepository
                    .findForUpdate(employeeId, leaveType.getLeaveTypeId(), year)
                    .orElseThrow(() -> new BusinessRuleException(
                            "No leave balance allocated for " + leaveType.getLeaveName() + " in " + year));
            BigDecimal remaining = balance.getAllocatedDays().subtract(balance.getUsedDays());
            if (remaining.compareTo(totalDays) < 0) {
                throw new BusinessRuleException(
                        "Insufficient " + leaveType.getLeaveName() + " balance. Available: "
                                + remaining + " days, requested: " + totalDays + " days.");
            }
        }

        LeaveRequest saved = leaveRequestRepository.save(LeaveRequest.builder()
                .employee(emp)
                .leaveType(leaveType)
                .startDate(req.getStartDate())
                .endDate(req.getEndDate())
                .totalDays(totalDays)
                .reason(req.getReason().trim())
                .status(LeaveStatus.PENDING)
                .build());

        return toDto(saved);
    }

    @Transactional
    public LeaveRequestDto reviewLeave(Integer leaveRequestId, Integer reviewerEmployeeId, boolean approved) {
        LeaveRequest lr = leaveRequestRepository.findByIdWithDetails(leaveRequestId)
                .orElseThrow(() -> new ResourceNotFoundException("Leave request not found: " + leaveRequestId));

        // Direct-Manager Authorization Invariant
        Employee directManager = lr.getEmployee().getManager();
        if (directManager == null || !directManager.getEmployeeId().equals(reviewerEmployeeId)) {
            throw new ForbiddenActionException(
                    "Direct-Manager Authorization Violation: Only "
                            + (directManager != null ? directManager.getFullName() : "an assigned direct manager")
                            + " can approve or reject leave requests for " + lr.getEmployee().getFullName() + ".");
        }

        if (lr.getStatus() != LeaveStatus.PENDING) {
            throw new BusinessRuleException("Leave request is already " + lr.getStatus() + ".");
        }

        Employee reviewer = employeeRepository.findById(reviewerEmployeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Reviewer not found"));

        lr.setReviewedBy(reviewer);
        if (!approved) {
            lr.setStatus(LeaveStatus.REJECTED);
            return toDto(leaveRequestRepository.save(lr));
        }

        // Atomic Paid Balance Deduction + Attendance ON_LEAVE insertion
        int year = lr.getStartDate().getYear();
        LeaveBalance balance = leaveBalanceRepository
                .findForUpdate(lr.getEmployee().getEmployeeId(), lr.getLeaveType().getLeaveTypeId(), year)
                .orElse(null);

        if (Boolean.TRUE.equals(lr.getLeaveType().getIsPaid())) {
            if (balance == null) {
                throw new BusinessRuleException("No leave balance record found for year " + year);
            }
            BigDecimal remaining = balance.getAllocatedDays().subtract(balance.getUsedDays());
            if (remaining.compareTo(lr.getTotalDays()) < 0) {
                throw new BusinessRuleException(
                        "Cannot approve leave: insufficient balance (" + remaining + " days left).");
            }
            balance.setUsedDays(balance.getUsedDays().add(lr.getTotalDays()));
            leaveBalanceRepository.save(balance);
        } else if (balance != null) {
            balance.setUsedDays(balance.getUsedDays().add(lr.getTotalDays()));
            leaveBalanceRepository.save(balance);
        }

        lr.setStatus(LeaveStatus.APPROVED);
        LeaveRequest saved = leaveRequestRepository.save(lr);

        // Insert ON_LEAVE rows into attendance_records for every day of approved leave
        LocalDate cursor = lr.getStartDate();
        while (!cursor.isAfter(lr.getEndDate())) {
            LocalDate date = cursor;
            AttendanceRecord att = attendanceRepository
                    .findByEmployeeEmployeeIdAndAttendanceDate(lr.getEmployee().getEmployeeId(), date)
                    .orElseGet(() -> AttendanceRecord.builder()
                            .employee(lr.getEmployee())
                            .attendanceDate(date)
                            .overtimeMinutes(0)
                            .build());
            att.setStatus(AttendanceStatus.ON_LEAVE);
            attendanceRepository.save(att);
            cursor = cursor.plusDays(1);
        }

        return toDto(saved);
    }

    @Transactional
    public LeaveRequestDto cancelLeave(Integer leaveRequestId, Integer employeeId) {
        LeaveRequest lr = leaveRequestRepository.findByIdWithDetails(leaveRequestId)
                .orElseThrow(() -> new ResourceNotFoundException("Leave request not found: " + leaveRequestId));

        if (!lr.getEmployee().getEmployeeId().equals(employeeId)) {
            throw new ForbiddenActionException("You can only cancel your own leave requests.");
        }
        if (lr.getStatus() != LeaveStatus.PENDING) {
            throw new BusinessRuleException("Only PENDING leave requests can be cancelled.");
        }
        lr.setStatus(LeaveStatus.CANCELLED);
        return toDto(leaveRequestRepository.save(lr));
    }

    @Transactional(readOnly = true)
    public PagedResponse<LeaveRequestDto> getLeaves(Integer employeeId, LeaveStatus status, int page, int size) {
        var paged = leaveRequestRepository.findPagedFiltered(
                employeeId, status, PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt")));
        return PagedResponse.from(paged.map(this::toDto));
    }

    @Transactional(readOnly = true)
    public List<LeaveRequestDto> getTeamLeaveRequests(Integer managerId, LeaveStatus status) {
        return leaveRequestRepository.findTeamRequests(managerId, status).stream()
                .map(this::toDto)
                .toList();
    }

    private LeaveRequestDto toDto(LeaveRequest lr) {
        return LeaveRequestDto.builder()
                .leaveRequestId(lr.getLeaveRequestId())
                .employeeId(lr.getEmployee().getEmployeeId())
                .employeeCode(lr.getEmployee().getEmployeeCode())
                .employeeName(lr.getEmployee().getFullName())
                .departmentName(lr.getEmployee().getDepartment().getDepartmentName())
                .leaveTypeId(lr.getLeaveType().getLeaveTypeId())
                .leaveName(lr.getLeaveType().getLeaveName())
                .isPaid(lr.getLeaveType().getIsPaid())
                .startDate(lr.getStartDate())
                .endDate(lr.getEndDate())
                .totalDays(lr.getTotalDays())
                .reason(lr.getReason())
                .status(lr.getStatus())
                .reviewedById(lr.getReviewedBy() != null ? lr.getReviewedBy().getEmployeeId() : null)
                .reviewedByName(lr.getReviewedBy() != null ? lr.getReviewedBy().getFullName() : null)
                .createdAt(lr.getCreatedAt())
                .build();
    }
}
