package com.nexahr.enterprise.payroll.service;

import com.nexahr.enterprise.attendance.entity.AttendanceRecord;
import com.nexahr.enterprise.attendance.entity.AttendanceStatus;
import com.nexahr.enterprise.attendance.entity.TimesheetStatus;
import com.nexahr.enterprise.attendance.repository.AttendanceRecordRepository;
import com.nexahr.enterprise.attendance.repository.TimesheetRepository;
import com.nexahr.enterprise.employee.entity.Employee;
import com.nexahr.enterprise.employee.entity.EmployeeStatus;
import com.nexahr.enterprise.employee.repository.EmployeeRepository;
import com.nexahr.enterprise.identity.security.UserPrincipal;
import com.nexahr.enterprise.leave.entity.LeaveBalance;
import com.nexahr.enterprise.leave.entity.LeaveStatus;
import com.nexahr.enterprise.leave.repository.LeaveBalanceRepository;
import com.nexahr.enterprise.leave.repository.LeaveRequestRepository;
import com.nexahr.enterprise.payroll.dto.DashboardDtos.*;
import com.nexahr.enterprise.payroll.entity.PayrollRecord;
import com.nexahr.enterprise.payroll.repository.PayrollRecordRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.Year;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final EmployeeRepository employeeRepository;
    private final AttendanceRecordRepository attendanceRepository;
    private final LeaveBalanceRepository leaveBalanceRepository;
    private final LeaveRequestRepository leaveRequestRepository;
    private final TimesheetRepository timesheetRepository;
    private final PayrollRecordRepository payrollRepository;

    @Transactional(readOnly = true)
    public DashboardSummaryDto getSummary(UserPrincipal principal) {
        List<Employee> allEmployees = employeeRepository.findAllWithDetails();
        long activeEmployees = allEmployees.stream()
                .filter(e -> e.getStatus() == EmployeeStatus.ACTIVE)
                .count();

        Map<String, Long> deptCounts = allEmployees.stream()
                .filter(e -> e.getStatus() == EmployeeStatus.ACTIVE)
                .collect(Collectors.groupingBy(
                        e -> e.getDepartment().getDepartmentName(),
                        LinkedHashMap::new,
                        Collectors.counting()));
        List<DepartmentHeadcountDto> departmentHeadcounts = deptCounts.entrySet().stream()
                .map(e -> DepartmentHeadcountDto.builder().departmentName(e.getKey()).count(e.getValue()).build())
                .toList();

        // Attendance stats & chart series
        List<AttendanceRecord> recentAttendance = attendanceRepository.findFiltered(null, LocalDate.now().minusDays(45), LocalDate.now());
        long totalPresentOrLate = recentAttendance.stream()
                .filter(a -> a.getStatus() == AttendanceStatus.PRESENT || a.getStatus() == AttendanceStatus.LATE)
                .count();
        long totalRecords = recentAttendance.size();
        double attendanceRate = totalRecords > 0
                ? Math.round((totalPresentOrLate * 1000.0) / totalRecords) / 10.0
                : 96.0;

        Map<LocalDate, List<AttendanceRecord>> byDate = recentAttendance.stream()
                .collect(Collectors.groupingBy(AttendanceRecord::getAttendanceDate, TreeMap::new, Collectors.toList()));
        List<AttendanceChartPointDto> attendanceSeries = byDate.entrySet().stream()
                .map(entry -> {
                    long present = entry.getValue().stream().filter(a -> a.getStatus() == AttendanceStatus.PRESENT).count();
                    long late = entry.getValue().stream().filter(a -> a.getStatus() == AttendanceStatus.LATE).count();
                    long onLeave = entry.getValue().stream().filter(a -> a.getStatus() == AttendanceStatus.ON_LEAVE).count();
                    long ot = entry.getValue().stream().mapToLong(a -> a.getOvertimeMinutes() != null ? a.getOvertimeMinutes() : 0).sum();
                    return AttendanceChartPointDto.builder()
                            .date(entry.getKey().toString())
                            .presentCount(present)
                            .lateCount(late)
                            .onLeaveCount(onLeave)
                            .overtimeMinutes(ot)
                            .build();
                })
                .toList();

        // Leave balance remaining for current employee
        List<LeaveBalance> myBalances = leaveBalanceRepository.findByEmployeeAndYear(principal.getEmployeeId(), Year.now().getValue());
        BigDecimal remainingLeaves = myBalances.stream()
                .filter(b -> Boolean.TRUE.equals(b.getLeaveType().getIsPaid()))
                .map(b -> b.getAllocatedDays().subtract(b.getUsedDays()).max(BigDecimal.ZERO))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Pending team approvals (leaves + timesheets)
        long pendingLeaves = leaveRequestRepository.findTeamRequests(principal.getEmployeeId(), LeaveStatus.PENDING).size();
        long pendingTimesheets = timesheetRepository.findTeamTimesheets(principal.getEmployeeId(), TimesheetStatus.SUBMITTED).size();
        long pendingApprovals = pendingLeaves + pendingTimesheets;

        // Latest payroll breakdown
        var latestPage = payrollRepository.findPagedFiltered(
                null, null, null,
                PageRequest.of(0, 1, Sort.by(Sort.Direction.DESC, "payrollMonth")));
        BigDecimal outflow = BigDecimal.ZERO;
        String latestMonthStr = "N/A";
        List<PayrollBreakdownDto> payrollBreakdown = List.of();

        if (!latestPage.isEmpty()) {
            LocalDate latestMonth = latestPage.getContent().get(0).getPayrollMonth();
            latestMonthStr = latestMonth.toString();
            List<PayrollRecord> monthRecords = payrollRepository.findAllByMonthWithEmployee(latestMonth);

            BigDecimal totalBasic = BigDecimal.ZERO;
            BigDecimal totalAllowances = BigDecimal.ZERO;
            BigDecimal totalIncentivesOt = BigDecimal.ZERO;
            BigDecimal totalTax = BigDecimal.ZERO;
            BigDecimal totalPfIns = BigDecimal.ZERO;

            for (PayrollRecord pr : monthRecords) {
                outflow = outflow.add(pr.getNetSalary());
                totalBasic = totalBasic.add(pr.getBasicSalary());
                totalAllowances = totalAllowances.add(pr.getAllowanceAmount());
                totalIncentivesOt = totalIncentivesOt.add(pr.getIncentiveAmount()).add(pr.getOvertimeAmount());
                totalTax = totalTax.add(pr.getTaxAmount());
                totalPfIns = totalPfIns.add(pr.getPfAmount()).add(pr.getInsuranceAmount());
            }

            payrollBreakdown = List.of(
                    PayrollBreakdownDto.builder().category("Basic Pay").amount(totalBasic).build(),
                    PayrollBreakdownDto.builder().category("Allowances").amount(totalAllowances).build(),
                    PayrollBreakdownDto.builder().category("Incentives & OT").amount(totalIncentivesOt).build(),
                    PayrollBreakdownDto.builder().category("Tax (TDS)").amount(totalTax).build(),
                    PayrollBreakdownDto.builder().category("PF & Insurance").amount(totalPfIns).build()
            );
        }

        return DashboardSummaryDto.builder()
                .totalActiveEmployees(activeEmployees)
                .attendanceRatePercent(attendanceRate)
                .leaveBalanceRemaining(remainingLeaves)
                .pendingTeamApprovals(pendingApprovals)
                .monthlyPayrollOutflow(outflow)
                .latestPayrollMonth(latestMonthStr)
                .departmentHeadcounts(departmentHeadcounts)
                .attendanceSeries(attendanceSeries)
                .payrollBreakdown(payrollBreakdown)
                .build();
    }
}
