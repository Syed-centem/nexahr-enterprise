import React, { useEffect, useState } from 'react';
import { extractApiError } from '../../api/axiosClient';
import { payrollApi } from '../../api/payrollApi';
import { EmployeeDto, EmployeeSalaryDto } from '../../types/hrms';
import { formatINR } from '../../utils/formatters';
import { Modal } from '../common/Modal';

interface SalaryStructureModalProps {
  open: boolean;
  onClose: () => void;
  employee: EmployeeDto | null;
  existingSalary: EmployeeSalaryDto | null;
  onSaved: () => void;
}

export const SalaryStructureModal: React.FC<SalaryStructureModalProps> = ({
  open,
  onClose,
  employee,
  existingSalary,
  onSaved,
}) => {
  const [basicSalary, setBasicSalary] = useState('75000');
  const [houseAllowance, setHouseAllowance] = useState('30000');
  const [travelAllowance, setTravelAllowance] = useState('8000');
  const [pfDeduction, setPfDeduction] = useState('4500');
  const [insuranceDeduction, setInsuranceDeduction] = useState('2200');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
    if (existingSalary) {
      setBasicSalary(String(existingSalary.basicSalary));
      setHouseAllowance(String(existingSalary.houseAllowance));
      setTravelAllowance(String(existingSalary.travelAllowance));
      setPfDeduction(String(existingSalary.pfDeduction));
      setInsuranceDeduction(String(existingSalary.insuranceDeduction));
    } else {
      setBasicSalary('75000');
      setHouseAllowance('30000');
      setTravelAllowance('8000');
      setPfDeduction('4500');
      setInsuranceDeduction('2200');
    }
  }, [open, existingSalary]);

  if (!employee) return null;

  const gross = Number(basicSalary || 0) + Number(houseAllowance || 0) + Number(travelAllowance || 0);
  const ded = Number(pfDeduction || 0) + Number(insuranceDeduction || 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await payrollApi.upsertSalary(employee.employeeId, {
        basicSalary: Number(basicSalary),
        houseAllowance: Number(houseAllowance),
        travelAllowance: Number(travelAllowance),
        pfDeduction: Number(pfDeduction),
        insuranceDeduction: Number(insuranceDeduction),
      });
      onSaved();
      onClose();
    } catch (err) {
      setError(extractApiError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Compensation Structure — ${employee.fullName}`}
      subtitle={`${employee.employeeCode} • ${employee.designationName}`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {error}
          </div>
        )}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Basic Salary (₹)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              required
              value={basicSalary}
              onChange={(e) => setBasicSalary(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">House Allowance (₹)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              required
              value={houseAllowance}
              onChange={(e) => setHouseAllowance(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Travel Allowance (₹)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              required
              value={travelAllowance}
              onChange={(e) => setTravelAllowance(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">PF Deduction (₹)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              required
              value={pfDeduction}
              onChange={(e) => setPfDeduction(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div className="col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Insurance Deduction (₹)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              required
              value={insuranceDeduction}
              onChange={(e) => setInsuranceDeduction(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm tabular-nums dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3.5 text-xs dark:bg-slate-800">
          <div>
            <span className="text-slate-500">Base Gross:</span>{' '}
            <strong className="tabular-nums text-emerald-600">{formatINR(gross)}</strong>
          </div>
          <div>
            <span className="text-slate-500">Pre-Tax Net:</span>{' '}
            <strong className="tabular-nums text-indigo-600">{formatINR(Math.max(0, gross - ded))}</strong>
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium dark:border-slate-700"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            {saving ? 'Saving...' : 'Save Salary Structure'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
