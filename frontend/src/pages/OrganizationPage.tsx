import React, { useEffect, useState } from 'react';
import { Building2, Clock, MapPin, Plus, Tag } from 'lucide-react';
import { extractApiError } from '../api/axiosClient';
import { organizationApi } from '../api/organizationApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { DepartmentDto, DesignationDto, OfficeLocationDto, ShiftDto } from '../types/hrms';

export const OrganizationPage: React.FC = () => {
  const { hasAnyPermission } = useAuth();
  const toast = useToast();
  const canEdit = hasAnyPermission('EMPLOYEE_CREATE', 'ROLE_MANAGE');

  const [departments, setDepartments] = useState<DepartmentDto[]>([]);
  const [designations, setDesignations] = useState<DesignationDto[]>([]);
  const [locations, setLocations] = useState<OfficeLocationDto[]>([]);
  const [shifts, setShifts] = useState<ShiftDto[]>([]);

  const [deptName, setDeptName] = useState('');
  const [desigName, setDesigName] = useState('');
  const [locName, setLocName] = useState('');
  const [locAddr, setLocAddr] = useState('');
  const [shiftName, setShiftName] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('18:00');
  const [grace, setGrace] = useState('10');

  const loadAll = async () => {
    const [summary, shiftList] = await Promise.all([
      organizationApi.getSummary(),
      organizationApi.getShifts(),
    ]);
    setDepartments(summary.departments);
    setDesignations(summary.designations);
    setLocations(summary.locations);
    setShifts(shiftList);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const addDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await organizationApi.createDepartment(deptName);
      toast.success('Department added', deptName);
      setDeptName('');
      await loadAll();
    } catch (err) {
      toast.error('Failed to add department', extractApiError(err));
    }
  };

  const addDesignation = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await organizationApi.createDesignation(desigName);
      toast.success('Designation added', desigName);
      setDesigName('');
      await loadAll();
    } catch (err) {
      toast.error('Failed to add designation', extractApiError(err));
    }
  };

  const addLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await organizationApi.createLocation(locName, locAddr);
      toast.success('Office location added', locName);
      setLocName('');
      setLocAddr('');
      await loadAll();
    } catch (err) {
      toast.error('Failed to add location', extractApiError(err));
    }
  };

  const addShift = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await organizationApi.createShift({
        shiftName,
        startTime: startTime.length === 5 ? `${startTime}:00` : startTime,
        endTime: endTime.length === 5 ? `${endTime}:00` : endTime,
        graceMinutes: Number(grace),
      });
      toast.success('Shift schedule added', shiftName);
      setShiftName('');
      await loadAll();
    } catch (err) {
      toast.error('Failed to add shift', extractApiError(err));
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Departments */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-indigo-50 p-1.5 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
              <Building2 className="h-4 w-4" />
            </div>
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">Departments</h3>
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {departments.length}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {departments.map((d) => (
            <span
              key={d.departmentId}
              className="rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-800"
            >
              {d.departmentName}
            </span>
          ))}
        </div>
        {canEdit && (
          <form onSubmit={addDepartment} className="mt-4 flex gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
            <input
              required
              value={deptName}
              onChange={(e) => setDeptName(e.target.value)}
              placeholder="New department name..."
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800"
            />
            <button className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700">
              <Plus className="h-3.5 w-3.5" /> Add
            </button>
          </form>
        )}
      </div>

      {/* Designations */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-emerald-50 p-1.5 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
              <Tag className="h-4 w-4" />
            </div>
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">Designations</h3>
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {designations.length}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {designations.map((d) => (
            <span
              key={d.designationId}
              className="rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-800"
            >
              {d.designationName}
            </span>
          ))}
        </div>
        {canEdit && (
          <form onSubmit={addDesignation} className="mt-4 flex gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
            <input
              required
              value={desigName}
              onChange={(e) => setDesigName(e.target.value)}
              placeholder="New designation title..."
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800"
            />
            <button className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700">
              <Plus className="h-3.5 w-3.5" /> Add
            </button>
          </form>
        )}
      </div>

      {/* Office Locations */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-rose-50 p-1.5 text-rose-600 dark:bg-rose-950 dark:text-rose-400">
              <MapPin className="h-4 w-4" />
            </div>
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">Office Locations</h3>
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {locations.length}
          </span>
        </div>
        <div className="space-y-2">
          {locations.map((l) => (
            <div key={l.locationId} className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/40">
              <div className="font-semibold text-slate-900 dark:text-white">{l.locationName}</div>
              <div className="mt-0.5 text-slate-500">{l.address}</div>
            </div>
          ))}
        </div>
        {canEdit && (
          <form onSubmit={addLocation} className="mt-4 space-y-2 border-t border-slate-100 pt-4 dark:border-slate-800">
            <div className="flex gap-2">
              <input
                required
                value={locName}
                onChange={(e) => setLocName(e.target.value)}
                placeholder="Location name..."
                className="w-1/2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
              <input
                required
                value={locAddr}
                onChange={(e) => setLocAddr(e.target.value)}
                placeholder="Full street address..."
                className="w-1/2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <button className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700">
              <Plus className="h-3.5 w-3.5" /> Add Office Location
            </button>
          </form>
        )}
      </div>

      {/* Work Shifts */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-card dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-amber-50 p-1.5 text-amber-600 dark:bg-amber-950 dark:text-amber-400">
              <Clock className="h-4 w-4" />
            </div>
            <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">Shift Schedules</h3>
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {shifts.length}
          </span>
        </div>
        <div className="space-y-2">
          {shifts.map((s) => (
            <div
              key={s.shiftId}
              className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/40"
            >
              <span className="font-semibold text-slate-900 dark:text-white">{s.shiftName}</span>
              <span className="tabular-nums font-medium text-slate-500">
                {s.startTime.slice(0, 5)} – {s.endTime.slice(0, 5)} • Grace {s.graceMinutes}m
              </span>
            </div>
          ))}
        </div>
        {canEdit && (
          <form onSubmit={addShift} className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
            <input
              required
              value={shiftName}
              onChange={(e) => setShiftName(e.target.value)}
              placeholder="Shift name..."
              className="col-span-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="time"
              required
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="time"
              required
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <input
              type="number"
              min="0"
              max="120"
              value={grace}
              onChange={(e) => setGrace(e.target.value)}
              placeholder="Grace mins"
              className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
            <button className="inline-flex items-center justify-center gap-1 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700">
              <Plus className="h-3.5 w-3.5" /> Add Shift
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
