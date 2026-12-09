package com.nexahr.enterprise.payroll.entity;

import com.nexahr.enterprise.employee.entity.Employee;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.DynamicUpdate;
import org.hibernate.annotations.OptimisticLockType;
import org.hibernate.annotations.OptimisticLocking;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "payroll_records", uniqueConstraints = @UniqueConstraint(name = "uq_pr_emp_month", columnNames = {"employee_id", "payroll_month"}))
@DynamicUpdate
@OptimisticLocking(type = OptimisticLockType.DIRTY)
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class PayrollRecord {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "payroll_id")
    private Integer payrollId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "employee_id", nullable = false)
    private Employee employee;

    @Column(name = "payroll_month", nullable = false)
    private LocalDate payrollMonth;

    @Column(name = "basic_salary", nullable = false, precision = 12, scale = 2)
    private BigDecimal basicSalary;

    @Column(name = "allowance_amount", nullable = false, precision = 12, scale = 2)
    @Builder.Default
    private BigDecimal allowanceAmount = BigDecimal.ZERO;

    @Column(name = "incentive_amount", nullable = false, precision = 12, scale = 2)
    @Builder.Default
    private BigDecimal incentiveAmount = BigDecimal.ZERO;

    @Column(name = "overtime_amount", nullable = false, precision = 12, scale = 2)
    @Builder.Default
    private BigDecimal overtimeAmount = BigDecimal.ZERO;

    @Column(name = "tax_amount", nullable = false, precision = 12, scale = 2)
    @Builder.Default
    private BigDecimal taxAmount = BigDecimal.ZERO;

    @Column(name = "pf_amount", nullable = false, precision = 12, scale = 2)
    @Builder.Default
    private BigDecimal pfAmount = BigDecimal.ZERO;

    @Column(name = "insurance_amount", nullable = false, precision = 12, scale = 2)
    @Builder.Default
    private BigDecimal insuranceAmount = BigDecimal.ZERO;

    @Column(name = "loan_amount", nullable = false, precision = 12, scale = 2)
    @Builder.Default
    private BigDecimal loanAmount = BigDecimal.ZERO;

    @Column(name = "unpaid_leave_amount", nullable = false, precision = 12, scale = 2)
    @Builder.Default
    private BigDecimal unpaidLeaveAmount = BigDecimal.ZERO;

    @Column(name = "gross_salary", nullable = false, precision = 12, scale = 2)
    private BigDecimal grossSalary;

    @Column(name = "total_deductions", nullable = false, precision = 12, scale = 2)
    private BigDecimal totalDeductions;

    @Column(name = "net_salary", nullable = false, precision = 12, scale = 2)
    private BigDecimal netSalary;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, columnDefinition = "ENUM('DRAFT','PROCESSED','PAID')")
    @Builder.Default
    private PayrollStatus status = PayrollStatus.DRAFT;

    @Column(name = "paid_at")
    private Instant paidAt;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;
}
