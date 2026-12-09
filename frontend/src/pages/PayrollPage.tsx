import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, FileText, Play, Save, Settings2, Wallet } from 'lucide-react';
import { extractApiError } from '../api/axiosClient';
import { employeeApi } from '../api/employeeApi';
import { payrollApi } from '../api/payrollApi';
import { StatusBadge } from '../components/common/StatusBadge';
import { PayslipModal } from '../components/payroll/PayslipModal';
import { SalaryStructureModal } from '../components/payroll/SalaryStructureModal';
import { useAuth } from '../context/AuthContext';
import { EmployeeDto, EmployeeSalaryDto, PayrollRecordDto, PayrollStatus } from '../types/hrms';
import { formatINR, formatMonthYear } from '../utils/formatters';

export const PayrollPage: React.FC = () => {
  const { user, hasPermission } = useAuth();
  const canManage = hasPermission('SALARY_MANAGE');

  const [tab, setTab] = useState<'runs' | 'salaries' | 'my'>(canManage ? 'runs' : 'my');
  const [payrollRecords, setPayrollRecords] = useState<PayrollRecordDto[]>([]);
  const [myPayslips, setMyPayslips] = useState<PayrollRecordDto[]>([]);
  const [salaries, setSalaries] = useState<EmployeeSalaryDto[]>([]);
  const [employees, setEmployees] = useState<EmployeeDto[]>([]);

  const [genYear, setGenYear] = useState(2026);
  const [genMonth, setGenMonth] = useState(12);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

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

  const handleGenerate = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await payrollApi.generateMonthly(genYear, genMonth);
      setFeedback({
        type: 'ok',
        text: `Payroll run for ${formatMonthYear(res.payrollMonth)}: ${res.generatedCount} generated, ${res.skippedExistingCount} existing skipped.`,
      });
      await loadData();
    } catch (err) {
      setFeedback({ type: 'err', text: extractApiError(err) });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveDraft = async (payrollId: number) => {
    const draft = editingDrafts[payrollId];
    if (!draft) return;
    setFeedback(null);
    try {
      await payrollApi.updateAdjustments(payrollId, {
        incentiveAmount: Number(draft.incentiveAmount || 0),
        taxAmount: Number(draft.taxAmount || 0),
        loanAmount: Number(draft.loanAmount || 0),
      });
      setFeedback({ type: 'ok', text: `Payroll #${payrollId} recalculated with BigDecimal precision.` });
      await loadData();
    } catch (err) {
      setFeedback({ type: 'err', text: extractApiError(err) });
    }
  };

  const handleTransition = async (payrollId: number, status: PayrollStatus) => {
    setFeedback(null);
    try {
      await payrollApi.transitionStatus(payrollId, status);
      setFeedback({ type: 'ok', text: `Payroll #${payrollId} transitioned to ${status}.` });
      await loadData();
    } catch (err) {
      setFeedback({ type: 'err', text: extractApiError(err) });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex rounded-lg border border-slate-200 bg-white p-1 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          {canManage && (
            <>
              <button
                onClick={() => setTab('runs')}
                className={`rounded-md px-3.5 py-1.5 text-xs font-medium ${
                  tab === 'runs' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Payroll Run Wizard
              </button>
              <button
                onClick={() => setTab('salaries')}
                className={`rounded-md px-3.5 py-1.5 text-xs font-medium ${
                  tab === 'salaries' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Salary Structures
              </button>
            </>
          )}
          <button
            onClick={() => setTab('my')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-medium ${
              tab === 'my' ? 'bg-indigo-600 text-white' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            My Payslips
          </button>
        </div>

        {canManage && tab === 'runs' && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <select
              value={genMonth}
              onChange={(e) => setGenMonth(Number(e.target.value))}
              className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-800"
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
              className="w-20 rounded-md border border-slate-300 bg-white px-2 py-1 text-xs tabular-nums dark:border-slate-700 dark:bg-slate-800"
            />
            <button
              disabled={busy}
              onClick={handleGenerate}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              <Play className="h-3.5 w-3.5" />
              {busy ? 'Generating...' : 'Generate Monthly Payroll'}
            </button>
          </div>
        )}
      </div>

      {feedback && (
        <div
          className={`rounded-xl border px-4 py-2.5 text-xs font-medium ${
            feedback.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300'
              : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Payroll Run Wizard Table */}
      {tab === 'runs' && canManage && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Monthly Payroll Ledger (DRAFT → PROCESSED → PAID)
            </h3>
            <p className="text-xs text-slate-500">
              Auto-computes Overtime & Unpaid Leave deductions; DRAFT rows support inline Incentive/Tax/Loan edits
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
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
                    <tr key={pr.payrollId}>
                      <td className="px-4 py-3 font-medium tabular-nums">{formatMonthYear(pr.payrollMonth)}</td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900 dark:text-white">{pr.employeeName}</div>
                        <div className="text-[11px] text-slate-500">{pr.employeeCode}</div>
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
                            className="w-24 rounded border border-slate-300 bg-white px-2 py-1 text-xs tabular-nums dark:border-slate-700 dark:bg-slate-800"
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
                              className="w-20 rounded border border-slate-300 bg-white px-2 py-1 text-xs tabular-nums dark:border-slate-700 dark:bg-slate-800"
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
                              className="w-20 rounded border border-slate-300 bg-white px-2 py-1 text-xs tabular-nums dark:border-slate-700 dark:bg-slate-800"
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
                                className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
                              >
                                <Save className="h-3 w-3" /> Save
                              </button>
                              <button
                                onClick={() => handleTransition(pr.payrollId, 'PROCESSED')}
                                className="rounded bg-indigo-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-indigo-700"
                              >
                                Process
                              </button>
                            </>
                          )}
                          {pr.status === 'PROCESSED' && (
                            <button
                              onClick={() => handleTransition(pr.payrollId, 'PAID')}
                              className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-emerald-700"
                            >
                              <CheckCircle2 className="h-3 w-3" /> Mark Paid
                            </button>
                          )}
                          <button
                            onClick={() => setSelectedPayslip(pr)}
                            className="inline-flex items-center gap-1 rounded border border-slate-300 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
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
      )}

      {/* Salary Structures Tab */}
      {tab === 'salaries' && canManage && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Employee Compensation Structures</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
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
                    <tr key={emp.employeeId}>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900 dark:text-white">{emp.fullName}</div>
                        <div className="text-[11px] text-slate-500">
                          {emp.employeeCode} • {emp.departmentName}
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
                          className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-2.5 py-1 text-[11px] font-medium hover:bg-slate-50 dark:border-slate-700"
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

      {/* My Payslips Tab */}
      {tab === 'my' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {myPayslips.map((pr) => (
            <div
              key={pr.payrollId}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    {formatMonthYear(pr.payrollMonth)}
                  </span>
                  <StatusBadge status={pr.status} />
                </div>
                <div className="mt-4 text-2xl font-bold tabular-nums text-indigo-600 dark:text-indigo-400">
                  {formatINR(pr.netSalary)}
                </div>
                <div className="mt-1 text-xs text-slate-500 tabular-nums">
                  Gross {formatINR(pr.grossSalary)} • Deductions {formatINR(pr.totalDeductions)}
                </div>
              </div>
              <button
                onClick={() => setSelectedPayslip(pr)}
                className="mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300"
              >
                <Wallet className="h-3.5 w-3.5" />
                View & Print PDF Payslip
              </button>
            </div>
          ))}
          {myPayslips.length === 0 && (
            <div className="col-span-full rounded-xl border border-dashed border-slate-300 p-8 text-center text-xs text-slate-500">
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
        onSaved={loadData}
      />
    </div>
  );
};
