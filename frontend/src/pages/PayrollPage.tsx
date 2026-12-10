import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, FileText, Play, Save, Settings2, Wallet } from 'lucide-react';
import { extractApiError } from '../api/axiosClient';
import { employeeApi } from '../api/employeeApi';
import { payrollApi } from '../api/payrollApi';
import { StatusBadge } from '../components/common/StatusBadge';
import { PayslipModal } from '../components/payroll/PayslipModal';
import { SalaryStructureModal } from '../components/payroll/SalaryStructureModal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { EmployeeDto, EmployeeSalaryDto, PayrollRecordDto, PayrollStatus } from '../types/hrms';
import { formatINR, formatMonthYear } from '../utils/formatters';

export const PayrollPage: React.FC = () => {
  const { user, hasPermission } = useAuth();
  const toast = useToast();
  const canManage = hasPermission('SALARY_MANAGE');

  const [tab, setTab] = useState<'runs' | 'salaries' | 'my'>(canManage ? 'runs' : 'my');
  const [payrollRecords, setPayrollRecords] = useState<PayrollRecordDto[]>([]);
  const [myPayslips, setMyPayslips] = useState<PayrollRecordDto[]>([]);
  const [salaries, setSalaries] = useState<EmployeeSalaryDto[]>([]);
  const [employees, setEmployees] = useState<EmployeeDto[]>([]);

  const [genYear, setGenYear] = useState(2026);
  const [genMonth, setGenMonth] = useState(12);
  const [busy, setBusy] = useState(false);

  const [editingDrafts, setEditingDrafts] = useState<
    Record<number, { incentiveAmount: string; taxAmount: string; loanAmount: string }>
  >({});

  const [selectedPayslip, setSelectedPayslip] = useState<PayrollRecordDto | null>(null);
  const [salaryModalEmployee, setSalaryModalEmployee] = useState<EmployeeDto | null>(null);
  const [salaryModalExisting, setSalaryModalExisting] = useState<EmployeeSalaryDto | null>(null);

  const loadData = useCallback(async () => {
    const mine = await payrollApi.getMyPayslips();
    setMyPayslips(mine.content);

    if (canManage) {
      const [allRuns, allSalaries, empPage] = await Promise.all([
        payrollApi.listAll({ page: 0, size: 50 }),
        payrollApi.getAllSalaries(),
        employeeApi.list({ page: 0, size: 50 }),
      ]);
      setPayrollRecords(allRuns.content);
      setSalaries(allSalaries);
      setEmployees(empPage.content);

      const draftMap: Record<number, { incentiveAmount: string; taxAmount: string; loanAmount: string }> = {};
      allRuns.content.forEach((pr) => {
        draftMap[pr.payrollId] = {
          incentiveAmount: String(pr.incentiveAmount),
          taxAmount: String(pr.taxAmount),
          loanAmount: String(pr.loanAmount),
        };
      });
      setEditingDrafts(draftMap);
    }
  }, [canManage]);

  useEffect(() => {
    setTab(canManage ? 'runs' : 'my');
    loadData();
  }, [canManage, loadData, user?.employeeId]);

  const totals = useMemo(() => {
    return payrollRecords.reduce(
      (acc, r) => {
        acc.gross += Number(r.grossSalary);
        acc.ded += Number(r.totalDeductions);
        acc.net += Number(r.netSalary);
        if (r.status === 'PAID') acc.paid++;
        else acc.pending++;
        return acc;
      },
      { gross: 0, ded: 0, net: 0, paid: 0, pending: 0 }
    );
  }, [payrollRecords]);

  const handleGenerate = async () => {
    setBusy(true);
    try {
      const res = await payrollApi.generateMonthly(genYear, genMonth);
      toast.success(
        `Payroll generated (${formatMonthYear(res.payrollMonth)})`,
        `${res.generatedCount} created, ${res.skippedExistingCount} existing skipped.`
      );
      await loadData();
    } catch (err) {
      toast.error('Generation failed', extractApiError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleSaveDraft = async (payrollId: number) => {
    const draft = editingDrafts[payrollId];
    if (!draft) return;
    try {
      await payrollApi.updateAdjustments(payrollId, {
        incentiveAmount: Number(draft.incentiveAmount || 0),
        taxAmount: Number(draft.taxAmount || 0),
        loanAmount: Number(draft.loanAmount || 0),
      });
      toast.success('Draft recalculated', `Payroll #${payrollId} updated with BigDecimal precision.`);
      await loadData();
    } catch (err) {
      toast.error('Update blocked', extractApiError(err));
    }
  };

  const handleTransition = async (payrollId: number, status: PayrollStatus) => {
    try {
      await payrollApi.transitionStatus(payrollId, status);
      toast.success(`Marked as ${status}`, `Payroll #${payrollId} transitioned cleanly.`);
      await loadData();
    } catch (err) {
      toast.error('Status transition failed', extractApiError(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex rounded-xl border border-slate-200 bg-white p-1 shadow-card dark:border-slate-800 dark:bg-slate-900">
          {canManage && (
            <>
              <button
                onClick={() => setTab('runs')}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                  tab === 'runs' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Payroll Run Wizard
              </button>
              <button
                onClick={() => setTab('salaries')}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                  tab === 'salaries' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Salary Structures
              </button>
            </>
          )}
          <button
            onClick={() => setTab('my')}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
              tab === 'my' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            My Payslips
          </button>
        </div>

        {canManage && tab === 'runs' && (
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 shadow-card dark:border-slate-800 dark:bg-slate-900">
            <select
              value={genMonth}
              onChange={(e) => setGenMonth(Number(e.target.value))}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium dark:border-slate-700 dark:bg-slate-800"
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                <option key={m} value={m}>
                  {new Date(2026, m - 1, 1).toLocaleDateString('en-IN', { month: 'long' })}
                </option>
              ))}
            </select>
            <input
              type="number"
              value={genYear}
              onChange={(e) => setGenYear(Number(e.target.value))}
              className="w-20 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium tabular-nums dark:border-slate-700 dark:bg-slate-800"
            />
            <button
              disabled={busy}
              onClick={handleGenerate}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
            >
              <Play className="h-3.5 w-3.5" />
              {busy ? 'Generating...' : 'Generate Monthly Payroll'}
            </button>
          </div>
        )}
      </div>

      {/* Payroll Run Wizard */}
      {tab === 'runs' && canManage && (
        <div className="space-y-4">
          {/* 3-Step Visual Stepper + Totals Summary */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-card dark:border-slate-800 dark:bg-slate-900/90">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Total Gross Ledger</div>
              <div className="mt-1 font-display text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                {formatINR(totals.gross)}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-card dark:border-slate-800 dark:bg-slate-900/90">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Total Deductions</div>
              <div className="mt-1 font-display text-xl font-bold tabular-nums text-rose-600">
                {formatINR(totals.ded)}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-card dark:border-slate-800 dark:bg-slate-900/90">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Net Disbursement</div>
              <div className="mt-1 font-display text-xl font-bold tabular-nums text-indigo-600 dark:text-indigo-400">
                {formatINR(totals.net)}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-card dark:border-slate-800 dark:bg-slate-900/90">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Run Progress</div>
              <div className="mt-1 font-display text-xl font-bold tabular-nums text-emerald-600">
                {totals.paid} Paid <span className="text-sm font-medium text-slate-400">/ {totals.pending} Open</span>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900/90">
            <div className="border-b border-slate-200/80 px-5 py-3.5 dark:border-slate-800">
              <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Monthly Payroll Ledger (DRAFT → PROCESSED → PAID)
              </h3>
              <p className="text-xs text-slate-500">
                Auto-computes Overtime & Unpaid Leave deductions; DRAFT rows allow inline adjustments
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50/90 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                  <tr>
                    <th className="px-4 py-3">Month</th>
                    <th className="px-4 py-3">Employee</th>
                    <th className="px-4 py-3">Base + OT</th>
                    <th className="px-4 py-3">Incentive (₹)</th>
                    <th className="px-4 py-3">Tax / Loan (₹)</th>
                    <th className="px-4 py-3">Net Pay</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Workflow</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {payrollRecords.map((pr) => {
                    const isDraft = pr.status === 'DRAFT';
                    const draft = editingDrafts[pr.payrollId];
                    return (
                      <tr key={pr.payrollId} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                        <td className="px-4 py-3 font-medium tabular-nums">{formatMonthYear(pr.payrollMonth)}</td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-slate-900 dark:text-white">{pr.employeeName}</div>
                          <div className="font-mono text-[10px] text-slate-500">{pr.employeeCode}</div>
                        </td>
                        <td className="px-4 py-3 tabular-nums">
                          <div>{formatINR(Number(pr.basicSalary) + Number(pr.allowanceAmount))}</div>
                          <div className="text-[11px] text-emerald-600">+OT {formatINR(pr.overtimeAmount)}</div>
                        </td>
                        <td className="px-4 py-3 tabular-nums">
                          {isDraft && draft ? (
                            <input
                              type="number"
                              value={draft.incentiveAmount}
                              onChange={(e) =>
                                setEditingDrafts((prev) => ({
                                  ...prev,
                                  [pr.payrollId]: { ...prev[pr.payrollId], incentiveAmount: e.target.value },
                                }))
                              }
                              className="w-24 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs tabular-nums dark:border-slate-700 dark:bg-slate-800"
                            />
                          ) : (
                            formatINR(pr.incentiveAmount)
                          )}
                        </td>
                        <td className="px-4 py-3 tabular-nums">
                          {isDraft && draft ? (
                            <div className="flex gap-1">
                              <input
                                type="number"
                                title="Tax"
                                value={draft.taxAmount}
                                onChange={(e) =>
                                  setEditingDrafts((prev) => ({
                                    ...prev,
                                    [pr.payrollId]: { ...prev[pr.payrollId], taxAmount: e.target.value },
                                  }))
                                }
                                className="w-20 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs tabular-nums dark:border-slate-700 dark:bg-slate-800"
                              />
                              <input
                                type="number"
                                title="Loan"
                                value={draft.loanAmount}
                                onChange={(e) =>
                                  setEditingDrafts((prev) => ({
                                    ...prev,
                                    [pr.payrollId]: { ...prev[pr.payrollId], loanAmount: e.target.value },
                                  }))
                                }
                                className="w-20 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs tabular-nums dark:border-slate-700 dark:bg-slate-800"
                              />
                            </div>
                          ) : (
                            <div>
                              {formatINR(pr.taxAmount)} / {formatINR(pr.loanAmount)}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 font-bold tabular-nums text-indigo-600 dark:text-indigo-400">
                          {formatINR(pr.netSalary)}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={pr.status} />
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {isDraft && (
                              <>
                                <button
                                  onClick={() => handleSaveDraft(pr.payrollId)}
                                  title="Save Draft Adjustments"
                                  className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
                                >
                                  <Save className="h-3 w-3" /> Save
                                </button>
                                <button
                                  onClick={() => handleTransition(pr.payrollId, 'PROCESSED')}
                                  className="rounded-lg bg-indigo-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-indigo-700"
                                >
                                  Process
                                </button>
                              </>
                            )}
                            {pr.status === 'PROCESSED' && (
                              <button
                                onClick={() => handleTransition(pr.payrollId, 'PAID')}
                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
                              >
                                <CheckCircle2 className="h-3 w-3" /> Mark Paid
                              </button>
                            )}
                            <button
                              onClick={() => setSelectedPayslip(pr)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                            >
                              <FileText className="h-3 w-3" /> Payslip
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Salary Structures */}
      {tab === 'salaries' && canManage && (
        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900/90">
          <div className="border-b border-slate-200/80 px-5 py-3.5 dark:border-slate-800">
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Employee Compensation Structures
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50/90 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3">Employee</th>
                  <th className="px-4 py-3">Basic</th>
                  <th className="px-4 py-3">HRA + Travel</th>
                  <th className="px-4 py-3">PF + Insurance</th>
                  <th className="px-4 py-3">Monthly Gross</th>
                  <th className="px-4 py-3 text-right">Configure</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {employees.map((emp) => {
                  const sal = salaries.find((s) => s.employeeId === emp.employeeId) || null;
                  return (
                    <tr key={emp.employeeId} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900 dark:text-white">{emp.fullName}</div>
                        <div className="text-[11px] text-slate-500">
                          <span className="font-mono">{emp.employeeCode}</span> • {emp.departmentName}
                        </div>
                      </td>
                      <td className="px-4 py-3 tabular-nums">{sal ? formatINR(sal.basicSalary) : 'Not configured'}</td>
                      <td className="px-4 py-3 tabular-nums">
                        {sal ? formatINR(Number(sal.houseAllowance) + Number(sal.travelAllowance)) : '—'}
                      </td>
                      <td className="px-4 py-3 tabular-nums">
                        {sal ? formatINR(Number(sal.pfDeduction) + Number(sal.insuranceDeduction)) : '—'}
                      </td>
                      <td className="px-4 py-3 font-semibold tabular-nums text-emerald-600">
                        {sal ? formatINR(sal.monthlyGrossBase) : '—'}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => {
                            setSalaryModalEmployee(emp);
                            setSalaryModalExisting(sal);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold hover:bg-slate-50 dark:border-slate-700"
                        >
                          <Settings2 className="h-3 w-3" /> {sal ? 'Edit' : 'Setup'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* My Payslips */}
      {tab === 'my' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {myPayslips.map((pr) => (
            <div
              key={pr.payrollId}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-elevated dark:border-slate-800 dark:bg-slate-900/90"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    {formatMonthYear(pr.payrollMonth)}
                  </span>
                  <StatusBadge status={pr.status} />
                </div>
                <div className="mt-4 font-display text-3xl font-bold tabular-nums text-indigo-600 dark:text-indigo-400">
                  {formatINR(pr.netSalary)}
                </div>
                <div className="mt-1 text-xs text-slate-500 tabular-nums">
                  Gross {formatINR(pr.grossSalary)} • Deductions {formatINR(pr.totalDeductions)}
                </div>
              </div>
              <button
                onClick={() => setSelectedPayslip(pr)}
                className="mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-50 px-4 py-2.5 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-200 transition hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-300 dark:ring-indigo-900"
              >
                <Wallet className="h-3.5 w-3.5" />
                View & Print PDF Payslip
              </button>
            </div>
          ))}
          {myPayslips.length === 0 && (
            <div className="col-span-full rounded-2xl border border-dashed border-slate-300 p-8 text-center text-xs text-slate-500">
              No payslips generated for your account yet.
            </div>
          )}
        </div>
      )}

      <PayslipModal record={selectedPayslip} onClose={() => setSelectedPayslip(null)} />
      <SalaryStructureModal
        open={Boolean(salaryModalEmployee)}
        onClose={() => setSalaryModalEmployee(null)}
        employee={salaryModalEmployee}
        existingSalary={salaryModalExisting}
        onSaved={() => {
          toast.success('Salary structure saved', 'Future payroll runs will snapshot these figures.');
          loadData();
        }}
      />
    </div>
  );
};
