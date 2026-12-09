package com.nexahr.enterprise.payroll.service;

import com.nexahr.enterprise.attendance.repository.AttendanceRecordRepository;
import com.nexahr.enterprise.common.dto.PagedResponse;
import com.nexahr.enterprise.common.exception.BusinessRuleException;
import com.nexahr.enterprise.common.exception.ResourceNotFoundException;
import com.nexahr.enterprise.employee.entity.Employee;
import com.nexahr.enterprise.employee.entity.EmployeeStatus;
import com.nexahr.enterprise.employee.repository.EmployeeRepository;
import com.nexahr.enterprise.leave.entity.LeaveRequest;
import com.nexahr.enterprise.leave.repository.LeaveRequestRepository;
import com.nexahr.enterprise.payroll.dto.PayrollDtos.*;
import com.nexahr.enterprise.payroll.entity.EmployeeSalary;
import com.nexahr.enterprise.payroll.entity.PayrollRecord;
import com.nexahr.enterprise.payroll.entity.PayrollStatus;
import com.nexahr.enterprise.payroll.repository.EmployeeSalaryRepository;
import com.nexahr.enterprise.payroll.repository.PayrollRecordRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PayrollService {

    private static final BigDecimal STANDARD_MONTHLY_HOURS = new BigDecimal("176.00");
    private static final BigDecimal OVERTIME_MULTIPLIER = new BigDecimal("1.50");
    private static final BigDecimal DAYS_IN_MONTH_DIVISOR = new BigDecimal("30.00");
    private static final BigDecimal MINUTES_PER_HOUR = new BigDecimal("60.00");

    private final EmployeeSalaryRepository salaryRepository;
    private final PayrollRecordRepository payrollRepository;
    private final EmployeeRepository employeeRepository;
    private final AttendanceRecordRepository attendanceRepository;
    private final LeaveRequestRepository leaveRequestRepository;

    @Transactional(readOnly = true)
    public List<EmployeeSalaryDto> getAllSalaries() {
        return salaryRepository.findAllWithEmployees().stream()
                .map(this::toSalaryDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public EmployeeSalaryDto getEmployeeSalary(Integer employeeId) {
        EmployeeSalary sal = salaryRepository.findByEmployeeIdWithEmployee(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Salary structure not found for employee: " + employeeId));
        return toSalaryDto(sal);
    }

    @Transactional
    public EmployeeSalaryDto upsertSalary(Integer employeeId, UpsertSalaryRequest req) {
        Employee emp = employeeRepository.findByIdWithDetails(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found: " + employeeId));

        EmployeeSalary sal = salaryRepository.findByEmployeeIdWithEmployee(employeeId)
                .orElseGet(() -> EmployeeSalary.builder().employee(emp).build());

        sal.setBasicSalary(scale(req.getBasicSalary()));
        sal.setHouseAllowance(scale(req.getHouseAllowance()));
        sal.setTravelAllowance(scale(req.getTravelAllowance()));
        sal.setPfDeduction(scale(req.getPfDeduction()));
        sal.setInsuranceDeduction(scale(req.getInsuranceDeduction()));

        return toSalaryDto(salaryRepository.save(sal));
    }

    @Transactional
    public GeneratePayrollResultDto generateMonthlyPayroll(int year, int month) {
        LocalDate monthStart = LocalDate.of(year, month, 1);
        LocalDate monthEnd = monthStart.withDayOfMonth(monthStart.lengthOfMonth());

        List<EmployeeSalary> salaries = salaryRepository.findAllWithEmployees();
        int generated = 0;
        int skipped = 0;

        for (EmployeeSalary sal : salaries) {
            Employee emp = sal.getEmployee();
            if (emp.getStatus() != EmployeeStatus.ACTIVE) {
                continue;
            }
            if (payrollRepository.findByEmployeeEmployeeIdAndPayrollMonth(emp.getEmployeeId(), monthStart).isPresent()) {
                skipped++;
                continue;
            }

            BigDecimal basic = scale(sal.getBasicSalary());
            BigDecimal allowances = scale(sal.getHouseAllowance().add(sal.getTravelAllowance()));
            BigDecimal pf = scale(sal.getPfDeduction());
            BigDecimal insurance = scale(sal.getInsuranceDeduction());

            // 1. Auto-calculate Overtime from attendance_records.overtime_minutes
            Integer otMinutes = attendanceRepository.sumOvertimeMinutes(emp.getEmployeeId(), monthStart, monthEnd);
            BigDecimal overtimeAmount = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
            if (otMinutes != null && otMinutes > 0) {
                BigDecimal otHours = BigDecimal.valueOf(otMinutes).divide(MINUTES_PER_HOUR, 4, RoundingMode.HALF_UP);
                BigDecimal hourlyRate = basic.divide(STANDARD_MONTHLY_HOURS, 4, RoundingMode.HALF_UP);
                overtimeAmount = otHours.multiply(hourlyRate).multiply(OVERTIME_MULTIPLIER)
                        .setScale(2, RoundingMode.HALF_UP);
            }

            // 2. Auto-calculate Unpaid Leave deduction from approved unpaid leaves
            List<LeaveRequest> unpaidLeaves = leaveRequestRepository
                    .findApprovedUnpaidLeavesOverlapping(emp.getEmployeeId(), monthStart, monthEnd);
            long unpaidDays = 0;
            for (LeaveRequest lr : unpaidLeaves) {
                LocalDate overlapStart = lr.getStartDate().isBefore(monthStart) ? monthStart : lr.getStartDate();
                LocalDate overlapEnd = lr.getEndDate().isAfter(monthEnd) ? monthEnd : lr.getEndDate();
                if (!overlapEnd.isBefore(overlapStart)) {
                    unpaidDays += ChronoUnit.DAYS.between(overlapStart, overlapEnd) + 1;
                }
            }
            BigDecimal dailyRate = basic.divide(DAYS_IN_MONTH_DIVISOR, 4, RoundingMode.HALF_UP);
            BigDecimal unpaidLeaveAmount = dailyRate.multiply(BigDecimal.valueOf(unpaidDays))
                    .setScale(2, RoundingMode.HALF_UP);

            // 3. Default TDS estimate (10% above 50,000 basic+allowance)
            BigDecimal taxableBase = basic.add(allowances).subtract(new BigDecimal("50000.00"));
            BigDecimal taxAmount = taxableBase.compareTo(BigDecimal.ZERO) > 0
                    ? taxableBase.multiply(new BigDecimal("0.10")).setScale(2, RoundingMode.HALF_UP)
                    : BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);

            PayrollRecord record = PayrollRecord.builder()
                    .employee(emp)
                    .payrollMonth(monthStart)
                    .basicSalary(basic)
                    .allowanceAmount(allowances)
                    .incentiveAmount(BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP))
                    .overtimeAmount(overtimeAmount)
                    .taxAmount(taxAmount)
                    .pfAmount(pf)
                    .insuranceAmount(insurance)
                    .loanAmount(BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP))
                    .unpaidLeaveAmount(unpaidLeaveAmount)
                    .status(PayrollStatus.DRAFT)
                    .build();

            recalculateTotals(record);
            payrollRepository.save(record);
            generated++;
        }

        return GeneratePayrollResultDto.builder()
                .payrollMonth(monthStart)
                .generatedCount(generated)
                .skippedExistingCount(skipped)
                .build();
    }

    @Transactional
    public PayrollRecordDto updateAdjustments(Integer payrollId, UpdatePayrollAdjustmentsRequest req) {
        PayrollRecord record = payrollRepository.findByIdWithDetails(payrollId)
                .orElseThrow(() -> new ResourceNotFoundException("Payroll record not found: " + payrollId));

        if (record.getStatus() == PayrollStatus.PAID) {
            throw new BusinessRuleException("Immutable Payroll Record: Paid payroll records cannot be modified.");
        }
        if (record.getStatus() == PayrollStatus.PROCESSED) {
            throw new BusinessRuleException("Processed payroll records are locked. Only DRAFT records can be adjusted.");
        }

        record.setIncentiveAmount(scale(req.getIncentiveAmount()));
        record.setTaxAmount(scale(req.getTaxAmount()));
        record.setLoanAmount(scale(req.getLoanAmount()));
        recalculateTotals(record);

        return toPayrollDto(payrollRepository.save(record));
    }

    @Transactional
    public PayrollRecordDto transitionStatus(Integer payrollId, PayrollStatus targetStatus) {
        PayrollRecord record = payrollRepository.findByIdWithDetails(payrollId)
                .orElseThrow(() -> new ResourceNotFoundException("Payroll record not found: " + payrollId));

        if (record.getStatus() == PayrollStatus.PAID) {
            throw new BusinessRuleException("Immutable Payroll Record: Already PAID and locked.");
        }
        if (record.getStatus() == PayrollStatus.DRAFT && targetStatus == PayrollStatus.PAID) {
            throw new BusinessRuleException("Payroll must move from DRAFT -> PROCESSED before marking as PAID.");
        }
        if (record.getStatus() == PayrollStatus.PROCESSED && targetStatus == PayrollStatus.DRAFT) {
            throw new BusinessRuleException("Cannot revert a PROCESSED payroll record back to DRAFT.");
        }

        record.setStatus(targetStatus);
        if (targetStatus == PayrollStatus.PAID) {
            record.setPaidAt(Instant.now());
        }
        return toPayrollDto(payrollRepository.save(record));
    }

    @Transactional(readOnly = true)
    public PagedResponse<PayrollRecordDto> listPayroll(
            Integer employeeId, LocalDate payrollMonth, PayrollStatus status, int page, int size
    ) {
        var paged = payrollRepository.findPagedFiltered(
                employeeId, payrollMonth, status,
                PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "payrollMonth").and(Sort.by("payrollId"))));
        return PagedResponse.from(paged.map(this::toPayrollDto));
    }

    @Transactional(readOnly = true)
    public PayrollRecordDto getPayrollById(Integer payrollId, Integer requesterEmployeeId, boolean canManageSalary) {
        PayrollRecord record = payrollRepository.findByIdWithDetails(payrollId)
                .orElseThrow(() -> new ResourceNotFoundException("Payroll record not found: " + payrollId));
        if (!canManageSalary && !record.getEmployee().getEmployeeId().equals(requesterEmployeeId)) {
            throw new BusinessRuleException("You are only authorized to view your own payslips.");
        }
        return toPayrollDto(record);
    }

    private void recalculateTotals(PayrollRecord record) {
        BigDecimal gross = record.getBasicSalary()
                .add(record.getAllowanceAmount())
                .add(record.getIncentiveAmount())
                .add(record.getOvertimeAmount())
                .setScale(2, RoundingMode.HALF_UP);

        BigDecimal deductions = record.getTaxAmount()
                .add(record.getPfAmount())
                .add(record.getInsuranceAmount())
                .add(record.getLoanAmount())
                .add(record.getUnpaidLeaveAmount())
                .setScale(2, RoundingMode.HALF_UP);

        BigDecimal net = gross.subtract(deductions).max(BigDecimal.ZERO).setScale(2, RoundingMode.HALF_UP);

        record.setGrossSalary(gross);
        record.setTotalDeductions(deductions);
        record.setNetSalary(net);
    }

    private BigDecimal scale(BigDecimal val) {
        return (val != null ? val : BigDecimal.ZERO).setScale(2, RoundingMode.HALF_UP);
    }

    private EmployeeSalaryDto toSalaryDto(EmployeeSalary es) {
        BigDecimal grossBase = es.getBasicSalary().add(es.getHouseAllowance()).add(es.getTravelAllowance());
        BigDecimal baseDed = es.getPfDeduction().add(es.getInsuranceDeduction());
        return EmployeeSalaryDto.builder()
                .salaryId(es.getSalaryId())
                .employeeId(es.getEmployee().getEmployeeId())
                .employeeCode(es.getEmployee().getEmployeeCode())
                .employeeName(es.getEmployee().getFullName())
                .departmentName(es.getEmployee().getDepartment().getDepartmentName())
                .designationName(es.getEmployee().getDesignation().getDesignationName())
                .basicSalary(es.getBasicSalary())
                .houseAllowance(es.getHouseAllowance())
                .travelAllowance(es.getTravelAllowance())
                .pfDeduction(es.getPfDeduction())
                .insuranceDeduction(es.getInsuranceDeduction())
                .monthlyGrossBase(grossBase)
                .monthlyNetEstimate(grossBase.subtract(baseDed).max(BigDecimal.ZERO))
                .build();
    }

    public PayrollRecordDto toPayrollDto(PayrollRecord pr) {
        return PayrollRecordDto.builder()
                .payrollId(pr.getPayrollId())
                .employeeId(pr.getEmployee().getEmployeeId())
                .employeeCode(pr.getEmployee().getEmployeeCode())
                .employeeName(pr.getEmployee().getFullName())
                .departmentName(pr.getEmployee().getDepartment().getDepartmentName())
                .designationName(pr.getEmployee().getDesignation().getDesignationName())
                .locationName(pr.getEmployee().getLocation().getLocationName())
                .payrollMonth(pr.getPayrollMonth())
                .basicSalary(pr.getBasicSalary())
                .allowanceAmount(pr.getAllowanceAmount())
                .incentiveAmount(pr.getIncentiveAmount())
                .overtimeAmount(pr.getOvertimeAmount())
                .taxAmount(pr.getTaxAmount())
                .pfAmount(pr.getPfAmount())
                .insuranceAmount(pr.getInsuranceAmount())
                .loanAmount(pr.getLoanAmount())
                .unpaidLeaveAmount(pr.getUnpaidLeaveAmount())
                .grossSalary(pr.getGrossSalary())
                .totalDeductions(pr.getTotalDeductions())
                .netSalary(pr.getNetSalary())
                .status(pr.getStatus())
                .paidAt(pr.getPaidAt())
                .createdAt(pr.getCreatedAt())
                .build();
    }
}
