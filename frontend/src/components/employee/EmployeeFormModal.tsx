import React, { useEffect, useState } from 'react';
import { extractApiError } from '../../api/axiosClient';
import { employeeApi } from '../../api/employeeApi';
import {
  DepartmentDto,
  DesignationDto,
  EmployeeDto,
  EmployeeStatus,
  EmploymentType,
  OfficeLocationDto,
  ShiftDto,
} from '../../types/hrms';
import { Modal } from '../common/Modal';

interface EmployeeFormModalProps {
  open: boolean;
  onClose: () => void;
  editingEmployee: EmployeeDto | null;
  departments: DepartmentDto[];
  designations: DesignationDto[];
  locations: OfficeLocationDto[];
  shifts: ShiftDto[];
  allEmployees: EmployeeDto[];
  onSaved: () => void;
}

export const EmployeeFormModal: React.FC<EmployeeFormModalProps> = ({
  open,
  onClose,
  editingEmployee,
  departments,
  designations,
  locations,
  shifts,
  allEmployees,
  onSaved,
}) => {
  const [employeeCode, setEmployeeCode] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [departmentId, setDepartmentId] = useState<number>(0);
  const [designationId, setDesignationId] = useState<number>(0);
  const [locationId, setLocationId] = useState<number>(0);
  const [shiftId, setShiftId] = useState<number>(0);
  const [managerId, setManagerId] = useState<string>('');
  const [employmentType, setEmploymentType] = useState<EmploymentType>('FULL_TIME');
  const [joiningDate, setJoiningDate] = useState('2026-12-01');
  const [status, setStatus] = useState<EmployeeStatus>('ACTIVE');
  const [initialRole, setInitialRole] = useState('EMPLOYEE');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setError(null);
    if (editingEmployee) {
      setEmployeeCode(editingEmployee.employeeCode);
      setFirstName(editingEmployee.firstName);
      setLastName(editingEmployee.lastName);
      setEmail(editingEmployee.email || '');
      setPhone(editingEmployee.phone);
      setDepartmentId(editingEmployee.departmentId);
      setDesignationId(editingEmployee.designationId);
      setLocationId(editingEmployee.locationId);
      setShiftId(editingEmployee.shiftId);
      setManagerId(editingEmployee.managerId ? String(editingEmployee.managerId) : '');
      setEmploymentType(editingEmployee.employmentType);
      setJoiningDate(editingEmployee.joiningDate);
      setStatus(editingEmployee.status);
    } else {
      setEmployeeCode(`EMP00${allEmployees.length + 1}`);
      setFirstName('');
      setLastName('');
      setEmail('');
      setPhone('+91-98450-10099');
      setDepartmentId(departments[0]?.departmentId || 1);
      setDesignationId(designations[0]?.designationId || 1);
      setLocationId(locations[0]?.locationId || 1);
      setShiftId(shifts[0]?.shiftId || 1);
      setManagerId('');
      setEmploymentType('FULL_TIME');
      setJoiningDate(new Date().toISOString().slice(0, 10));
      setStatus('ACTIVE');
      setInitialRole('EMPLOYEE');
    }
  }, [open, editingEmployee, departments, designations, locations, shifts, allEmployees.length]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const mgr = managerId ? Number(managerId) : null;
      if (editingEmployee) {
        await employeeApi.update(editingEmployee.employeeId, {
          firstName,
          lastName,
          phone,
          departmentId,
          designationId,
          locationId,
          shiftId,
          managerId: mgr,
          employmentType,
          status,
        });
      } else {
        await employeeApi.create({
          employeeCode,
          firstName,
          lastName,
          email,
          phone,
          departmentId,
          designationId,
          locationId,
          shiftId,
          managerId: mgr,
          employmentType,
          joiningDate,
          initialRole,
        });
      }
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
      title={editingEmployee ? `Edit Employee (${editingEmployee.employeeCode})` : 'Onboard New Employee'}
      subtitle={
        editingEmployee
          ? 'Updates validate self-hierarchy cycle guards automatically'
          : 'Creates Employee record, Login account, and 2026 Leave Balances'
      }
      maxWidthClass="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {!editingEmployee && (
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Employee Code</label>
              <input
                required
                value={employeeCode}
                onChange={(e) => setEmployeeCode(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
          )}
          {!editingEmployee && (
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Corporate Email</label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@hrms.com"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">First Name</label>
            <input
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Last Name</label>
            <input
              required
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Phone</label>
            <input
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Department</label>
            <select
              value={departmentId}
              onChange={(e) => setDepartmentId(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              {departments.map((d) => (
                <option key={d.departmentId} value={d.departmentId}>
                  {d.departmentName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Designation</label>
            <select
              value={designationId}
              onChange={(e) => setDesignationId(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              {designations.map((d) => (
                <option key={d.designationId} value={d.designationId}>
                  {d.designationName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Office Location</label>
            <select
              value={locationId}
              onChange={(e) => setLocationId(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              {locations.map((l) => (
                <option key={l.locationId} value={l.locationId}>
                  {l.locationName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Work Shift</label>
            <select
              value={shiftId}
              onChange={(e) => setShiftId(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              {shifts.map((s) => (
                <option key={s.shiftId} value={s.shiftId}>
                  {s.shiftName} ({s.startTime.slice(0, 5)}–{s.endTime.slice(0, 5)})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Reporting Manager</label>
            <select
              value={managerId}
              onChange={(e) => setManagerId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="">None (Top Executive)</option>
              {allEmployees.map((emp) => (
                <option key={emp.employeeId} value={emp.employeeId}>
                  {emp.fullName} ({emp.employeeCode})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Employment Type</label>
            <select
              value={employmentType}
              onChange={(e) => setEmploymentType(e.target.value as EmploymentType)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="FULL_TIME">Full Time</option>
              <option value="PART_TIME">Part Time</option>
              <option value="CONTRACT">Contract</option>
              <option value="INTERN">Intern</option>
            </select>
          </div>

          {!editingEmployee ? (
            <>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Joining Date</label>
                <input
                  type="date"
                  required
                  value={joiningDate}
                  onChange={(e) => setJoiningDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Initial Role</label>
                <select
                  value={initialRole}
                  onChange={(e) => setInitialRole(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                >
                  <option value="EMPLOYEE">EMPLOYEE</option>
                  <option value="MANAGER">MANAGER</option>
                  <option value="HR">HR</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
              </div>
            </>
          ) : (
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">Employment Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as EmployeeStatus)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
                <option value="RESIGNED">RESIGNED</option>
                <option value="TERMINATED">TERMINATED</option>
              </select>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {saving ? 'Saving...' : editingEmployee ? 'Save Changes' : 'Onboard Employee'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
