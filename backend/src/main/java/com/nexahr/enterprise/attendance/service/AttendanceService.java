package com.nexahr.enterprise.attendance.service;

import com.nexahr.enterprise.attendance.dto.AttendanceDtos.*;
import com.nexahr.enterprise.attendance.entity.AttendanceRecord;
import com.nexahr.enterprise.attendance.entity.AttendanceStatus;
import com.nexahr.enterprise.attendance.entity.Shift;
import com.nexahr.enterprise.attendance.repository.AttendanceRecordRepository;
import com.nexahr.enterprise.common.dto.PagedResponse;
import com.nexahr.enterprise.common.exception.BusinessRuleException;
import com.nexahr.enterprise.common.exception.ResourceNotFoundException;
import com.nexahr.enterprise.employee.entity.Employee;
import com.nexahr.enterprise.employee.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.*;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class AttendanceService {

    private static final ZoneId ORG_ZONE = ZoneId.of("Asia/Kolkata");

    private final AttendanceRecordRepository attendanceRepository;
    private final EmployeeRepository employeeRepository;
    private final ShiftService shiftService;

    @Transactional(readOnly = true)
    public TodayAttendanceStatusDto getTodayStatus(Integer employeeId) {
        Employee emp = employeeRepository.findByIdWithDetails(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found: " + employeeId));
        LocalDate today = LocalDate.now(ORG_ZONE);
        Optional<AttendanceRecord> rec = attendanceRepository.findByEmployeeEmployeeIdAndAttendanceDate(employeeId, today);
        return TodayAttendanceStatusDto.builder()
                .date(today)
                .shift(shiftService.toDto(emp.getShift()))
                .record(rec.map(this::toDto).orElse(null))
                .checkedIn(rec.isPresent() && rec.get().getCheckIn() != null)
                .checkedOut(rec.isPresent() && rec.get().getCheckOut() != null)
                .build();
    }

    @Transactional
    public AttendanceRecordDto checkIn(Integer employeeId) {
        Employee emp = employeeRepository.findByIdWithDetails(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found: " + employeeId));

        ZonedDateTime nowZoned = ZonedDateTime.now(ORG_ZONE);
        LocalDate today = nowZoned.toLocalDate();

        Optional<AttendanceRecord> existingOpt =
                attendanceRepository.findByEmployeeEmployeeIdAndAttendanceDate(employeeId, today);
        if (existingOpt.isPresent()) {
            AttendanceRecord existing = existingOpt.get();
            if (existing.getStatus() == AttendanceStatus.ON_LEAVE) {
                throw new BusinessRuleException("Cannot check in: you have an approved leave on " + today + ".");
            }
            if (existing.getCheckIn() != null) {
                throw new BusinessRuleException("Double check-in blocked: you have already checked in today.");
            }
        }

        Shift shift = emp.getShift();
        LocalDateTime graceDeadline = LocalDateTime.of(today, shift.getStartTime())
                .plusMinutes(shift.getGraceMinutes());
        AttendanceStatus computedStatus = nowZoned.toLocalDateTime().isAfter(graceDeadline)
                ? AttendanceStatus.LATE
                : AttendanceStatus.PRESENT;

        AttendanceRecord record = existingOpt.orElseGet(() -> AttendanceRecord.builder()
                .employee(emp)
                .attendanceDate(today)
                .build());
        record.setCheckIn(nowZoned.toInstant());
        record.setStatus(computedStatus);
        record.setOvertimeMinutes(0);

        return toDto(attendanceRepository.save(record));
    }

    @Transactional
    public AttendanceRecordDto checkOut(Integer employeeId) {
        Employee emp = employeeRepository.findByIdWithDetails(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found: " + employeeId));

        ZonedDateTime nowZoned = ZonedDateTime.now(ORG_ZONE);
        LocalDate today = nowZoned.toLocalDate();

        AttendanceRecord record = attendanceRepository.findByEmployeeEmployeeIdAndAttendanceDate(employeeId, today)
                .orElseThrow(() -> new BusinessRuleException("No check-in record found for today (" + today + ")."));

        if (record.getCheckIn() == null) {
            throw new BusinessRuleException("Cannot check out before checking in.");
        }
        if (record.getCheckOut() != null) {
            throw new BusinessRuleException("You have already checked out today.");
        }

        Shift shift = emp.getShift();
        LocalDate endDate = shift.getEndTime().isBefore(shift.getStartTime())
                ? record.getAttendanceDate().plusDays(1)
                : record.getAttendanceDate();
        LocalDateTime shiftEndLocal = LocalDateTime.of(endDate, shift.getEndTime());
        LocalDateTime nowLocal = nowZoned.toLocalDateTime();

        int overtimeMinutes = 0;
        if (nowLocal.isAfter(shiftEndLocal)) {
            overtimeMinutes = (int) Duration.between(shiftEndLocal, nowLocal).toMinutes();
        }

        record.setCheckOut(nowZoned.toInstant());
        record.setOvertimeMinutes(overtimeMinutes);

        return toDto(attendanceRepository.save(record));
    }

    @Transactional(readOnly = true)
    public List<AttendanceRecordDto> getAttendanceRange(Integer employeeId, LocalDate startDate, LocalDate endDate) {
        return attendanceRepository.findFiltered(employeeId, startDate, endDate).stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public PagedResponse<AttendanceRecordDto> getPagedAttendance(
            Integer employeeId, LocalDate startDate, LocalDate endDate, int page, int size
    ) {
        var paged = attendanceRepository.findPagedFiltered(
                employeeId, startDate, endDate,
                PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "attendanceDate")));
        return PagedResponse.from(paged.map(this::toDto));
    }

    public AttendanceRecordDto toDto(AttendanceRecord a) {
        return AttendanceRecordDto.builder()
                .attendanceId(a.getAttendanceId())
                .employeeId(a.getEmployee().getEmployeeId())
                .employeeCode(a.getEmployee().getEmployeeCode())
                .employeeName(a.getEmployee().getFullName())
                .departmentName(a.getEmployee().getDepartment().getDepartmentName())
                .attendanceDate(a.getAttendanceDate())
                .checkIn(a.getCheckIn())
                .checkOut(a.getCheckOut())
                .status(a.getStatus())
                .overtimeMinutes(a.getOvertimeMinutes())
                .build();
    }
}
