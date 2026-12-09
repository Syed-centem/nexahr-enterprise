import React from 'react';
import { Printer, ShieldCheck } from 'lucide-react';
import { PayrollRecordDto } from '../../types/hrms';
import { formatDate, formatINR, formatMonthYear } from '../../utils/formatters';
import { amountToIndianWords } from '../../utils/numberToWords';
import { Modal } from '../common/Modal';
import { StatusBadge } from '../common/StatusBadge';

interface PayslipModalProps {
  record: PayrollRecordDto | null;
  onClose: () => void;
}

export const PayslipModal: React.FC<PayslipModalProps> = ({ record, onClose }) => {
  if (!record) return null;

  const earnings = [
    { label: 'Basic Salary', amount: record.basicSalary },
    { label: 'Allowances (HRA + Travel)', amount: record.allowanceAmount },
    { label: 'Performance Incentives', amount: record.incentiveAmount },
    { label: 'Overtime Compensation', amount: record.overtimeAmount },
  ];

  const deductions = [
    { label: 'Income Tax (TDS)', amount: record.taxAmount },
    { label: 'Provident Fund (PF)', amount: record.pfAmount },
    { label: 'Health Insurance Premium', amount: record.insuranceAmount },
    { label: 'Loan / Advance Recovery', amount: record.loanAmount },
    { label: 'Unpaid Leave Deduction', amount: record.unpaidLeaveAmount },
  ];

  return (
    <Modal
      open={Boolean(record)}
      onClose={onClose}
      title="Digital Salary Payslip"
      subtitle={`${record.employeeCode} • ${formatMonthYear(record.payrollMonth)}`}
      maxWidthClass="max-w-3xl"
    >
      <div className="no-print mb-4 flex items-center justify-between rounded-xl bg-slate-50 px-4 py-2.5 dark:bg-slate-800/60">
        <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          Immutable cryptographic snapshot • Status: <StatusBadge status={record.status} />
        </div>
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700"
        >
          <Printer className="h-3.5 w-3.5" />
          Print / Save PDF
        </button>
      </div>

      <div
        id="payslip-print-area"
        className="rounded-xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm"
      >
        {/* Company Header */}
        <div className="flex items-start justify-between border-b-2 border-slate-900 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-lg font-bold text-white">
              N
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight text-slate-900">NexaHR Enterprise Technologies Pvt. Ltd.</h2>
              <p className="text-xs text-slate-500">Outer Ring Road, Bellandur, Bengaluru 560103 • CIN: U72900KA2021PTC148201</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs font-semibold uppercase tracking-wider text-indigo-600">Salary Statement</div>
            <div className="text-sm font-bold text-slate-900">{formatMonthYear(record.payrollMonth)}</div>
            <div className="text-[11px] text-slate-500">Payslip #{record.payrollId}</div>
          </div>
        </div>

        {/* Employee Metadata */}
        <div className="mt-4 grid grid-cols-2 gap-x-8 gap-y-2 rounded-lg border border-slate-200 bg-slate-50/70 p-4 text-xs sm:grid-cols-3">
          <div>
            <span className="text-slate-500">Employee Name:</span>
            <div className="font-semibold text-slate-900">{record.employeeName}</div>
          </div>
          <div>
            <span className="text-slate-500">Employee Code:</span>
            <div className="font-semibold tabular-nums text-slate-900">{record.employeeCode}</div>
          </div>
          <div>
            <span className="text-slate-500">Department:</span>
            <div className="font-semibold text-slate-900">{record.departmentName}</div>
          </div>
          <div>
            <span className="text-slate-500">Designation:</span>
            <div className="font-semibold text-slate-900">{record.designationName}</div>
          </div>
          <div>
            <span className="text-slate-500">Work Location:</span>
            <div className="font-semibold text-slate-900">{record.locationName}</div>
          </div>
          <div>
            <span className="text-slate-500">Payment Date:</span>
            <div className="font-semibold text-slate-900">
              {record.paidAt ? formatDate(record.paidAt) : 'Pending Disbursement'}
            </div>
          </div>
        </div>

        {/* Earnings vs Deductions Table */}
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="overflow-hidden rounded-lg border border-slate-200">
            <div className="border-b border-slate-200 bg-emerald-50/70 px-4 py-2 text-xs font-bold uppercase tracking-wider text-emerald-800">
              Earnings
            </div>
            <table className="w-full text-xs">
              <tbody className="divide-y divide-slate-100">
                {earnings.map((item) => (
                  <tr key={item.label}>
                    <td className="px-4 py-2.5 text-slate-600">{item.label}</td>
                    <td className="px-4 py-2.5 text-right font-medium tabular-nums text-slate-900">
                      {formatINR(item.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-slate-200 bg-slate-50 font-semibold">
                  <td className="px-4 py-2.5 text-slate-900">Total Gross Earnings</td>
                  <td className="px-4 py-2.5 text-right tabular-nums text-emerald-700">
                    {formatINR(record.grossSalary)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div className="overflow-hidden rounded-lg border border-slate-200">
            <div className="border-b border-slate-200 bg-rose-50/70 px-4 py-2 text-xs font-bold uppercase tracking-wider text-rose-800">
              Deductions
            </div>
            <table className="w-full text-xs">
              <tbody className="divide-y divide-slate-100">
                {deductions.map((item) => (
                  <tr key={item.label}>
                    <td className="px-4 py-2.5 text-slate-600">{item.label}</td>
                    <td className="px-4 py-2.5 text-right font-medium tabular-nums text-slate-900">
                      {formatINR(item.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-slate-200 bg-slate-50 font-semibold">
                  <td className="px-4 py-2.5 text-slate-900">Total Deductions</td>
                  <td className="px-4 py-2.5 text-right tabular-nums text-rose-700">
                    {formatINR(record.totalDeductions)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* Net Pay Banner */}
        <div className="mt-5 flex flex-col justify-between gap-2 rounded-xl border border-indigo-200 bg-indigo-50/60 p-4 sm:flex-row sm:items-center">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-indigo-700">
              Net Salary Payable
            </div>
            <div className="mt-0.5 text-xs italic text-slate-700">
              {amountToIndianWords(Number(record.netSalary))}
            </div>
          </div>
          <div className="text-2xl font-bold tracking-tight text-indigo-700 tabular-nums">
            {formatINR(record.netSalary)}
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-3 text-[10px] text-slate-400">
          <span>This is a computer-generated payslip and does not require a physical signature.</span>
          <span>NexaHR Enterprise Payroll Engine</span>
        </div>
      </div>
    </Modal>
  );
};
