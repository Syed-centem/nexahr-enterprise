import React, { useCallback, useEffect, useState } from 'react';
import { Building2, GitFork, LayoutGrid, List, MapPin, Plus, RotateCcw, Search } from 'lucide-react';
import { employeeApi } from '../api/employeeApi';
import { organizationApi } from '../api/organizationApi';
import { StatusBadge } from '../components/common/StatusBadge';
import { EmployeeDrawer } from '../components/employee/EmployeeDrawer';
import { EmployeeFormModal } from '../components/employee/EmployeeFormModal';
import { OrgChartTree } from '../components/employee/OrgChartTree';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  DepartmentDto,
  DesignationDto,
  EmployeeDto,
  EmployeeStatus,
  EmploymentType,
  OfficeLocationDto,
  OrgChartNodeDto,
  ShiftDto,
} from '../types/hrms';
import { formatDate, getInitials } from '../utils/formatters';

export const DirectoryPage: React.FC = () => {
  const { hasPermission } = useAuth();
  const toast = useToast();
  const [viewMode, setViewMode] = useState<'table' | 'grid' | 'orgchart'>('table');
  const [employees, setEmployees] = useState<EmployeeDto[]>([]);
  const [orgChart, setOrgChart] = useState<OrgChartNodeDto[]>([]);
  const [departments, setDepartments] = useState<DepartmentDto[]>([]);
  const [designations, setDesignations] = useState<DesignationDto[]>([]);
  const [locations, setLocations] = useState<OfficeLocationDto[]>([]);
  const [shifts, setShifts] = useState<ShiftDto[]>([]);

  const [search, setSearch] = useState('');
  const [departmentId, setDepartmentId] = useState<string>('');
  const [locationId, setLocationId] = useState<string>('');
  const [status, setStatus] = useState<string>('');
  const [employmentType, setEmploymentType] = useState<string>('');

  const [selectedEmployee, setSelectedEmployee] = useState<EmployeeDto | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<EmployeeDto | null>(null);

  const loadMasterData = useCallback(async () => {
    const [org, shiftList] = await Promise.all([
      organizationApi.getSummary(),
      organizationApi.getShifts(),
    ]);
    setDepartments(org.departments);
    setDesignations(org.designations);
    setLocations(org.locations);
    setShifts(shiftList);
  }, []);

  const loadDirectory = useCallback(async () => {
    const [paged, tree] = await Promise.all([
      employeeApi.list({
        search: search || undefined,
        departmentId: departmentId ? Number(departmentId) : undefined,
        locationId: locationId ? Number(locationId) : undefined,
        status: (status as EmployeeStatus) || undefined,
        employmentType: (employmentType as EmploymentType) || undefined,
        page: 0,
        size: 50,
      }),
      employeeApi.getOrgChart(),
    ]);
    setEmployees(paged.content);
    setOrgChart(tree);
  }, [search, departmentId, locationId, status, employmentType]);

  useEffect(() => {
    loadMasterData();
  }, [loadMasterData]);

  useEffect(() => {
    loadDirectory();
  }, [loadDirectory]);

  const handleSelectById = async (id: number) => {
    const emp = await employeeApi.getById(id);
    setSelectedEmployee(emp);
  };

  const hasFilters = Boolean(search || departmentId || locationId || status || employmentType);
  const clearFilters = () => {
    setSearch('');
    setDepartmentId('');
    setLocationId('');
    setStatus('');
    setEmploymentType('');
  };

  return (
    <div className="space-y-5">
      {/* Department Quick Filter Pills + Toolbar */}
      <div className="space-y-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-card dark:border-slate-800 dark:bg-slate-900/90">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => setDepartmentId('')}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                departmentId === ''
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              All Teams
            </button>
            {departments.map((d) => (
              <button
                key={d.departmentId}
                onClick={() => setDepartmentId(String(d.departmentId))}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  departmentId === String(d.departmentId)
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {d.departmentName}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-800">
              <button
                onClick={() => setViewMode('table')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  viewMode === 'table'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                    : 'text-slate-500'
                }`}
              >
                <List className="h-3.5 w-3.5" />
                Table
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  viewMode === 'grid'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                    : 'text-slate-500'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Cards
              </button>
              <button
                onClick={() => setViewMode('orgchart')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  viewMode === 'orgchart'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white'
                    : 'text-slate-500'
                }`}
              >
                <GitFork className="h-3.5 w-3.5" />
                Org Chart
              </button>
            </div>

            {hasPermission('EMPLOYEE_CREATE') && (
              <button
                onClick={() => {
                  setEditingEmployee(null);
                  setFormOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700"
              >
                <Plus className="h-3.5 w-3.5" />
                Onboard Employee
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, code, or phone..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-1.5 pl-9 pr-3 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <select
            value={locationId}
            onChange={(e) => setLocationId(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="">All Locations</option>
            {locations.map((l) => (
              <option key={l.locationId} value={l.locationId}>
                {l.locationName}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="INACTIVE">INACTIVE</option>
            <option value="RESIGNED">RESIGNED</option>
            <option value="TERMINATED">TERMINATED</option>
          </select>

          <select
            value={employmentType}
            onChange={(e) => setEmploymentType(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="">All Types</option>
            <option value="FULL_TIME">Full Time</option>
            <option value="PART_TIME">Part Time</option>
            <option value="CONTRACT">Contract</option>
            <option value="INTERN">Intern</option>
          </select>

          {hasFilters && (
            <button
              onClick={clearFilters}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
            >
              <RotateCcw className="h-3 w-3" /> Reset
            </button>
          )}
        </div>
      </div>

      {/* Views */}
      {viewMode === 'table' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900/90">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50/90 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3.5">Employee</th>
                  <th className="px-4 py-3.5">Department & Role</th>
                  <th className="px-4 py-3.5">Location & Shift</th>
                  <th className="px-4 py-3.5">Reports To</th>
                  <th className="px-4 py-3.5">Joined</th>
                  <th className="px-4 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {employees.map((emp) => (
                  <tr
                    key={emp.employeeId}
                    onClick={() => setSelectedEmployee(emp)}
                    className="group cursor-pointer transition hover:bg-indigo-50/40 dark:hover:bg-slate-800/50"
                  >
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-xs font-bold text-white shadow-sm">
                          {getInitials(emp.fullName)}
                        </div>
                        <div>
                          <div className="font-semibold text-slate-900 group-hover:text-indigo-600 dark:text-white">
                            {emp.fullName}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            <span className="font-mono">{emp.employeeCode}</span> • {emp.email || emp.phone}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-medium text-slate-800 dark:text-slate-200">{emp.designationName}</div>
                      <div className="text-[11px] text-slate-500">{emp.departmentName}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="text-slate-800 dark:text-slate-200">{emp.locationName}</div>
                      <div className="text-[11px] text-slate-500">{emp.shiftName}</div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">
                      {emp.managerName || <span className="text-slate-400">Executive</span>}
                    </td>
                    <td className="px-4 py-3.5 tabular-nums text-slate-600 dark:text-slate-300">
                      {formatDate(emp.joiningDate)}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={emp.status} />
                    </td>
                  </tr>
                ))}
                {employees.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                      No employees match your current filter criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {employees.map((emp) => (
            <div
              key={emp.employeeId}
              onClick={() => setSelectedEmployee(emp)}
              className="group cursor-pointer rounded-2xl border border-slate-200/90 bg-white p-5 shadow-card transition-all hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-elevated dark:border-slate-800 dark:bg-slate-900/90"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 font-display text-sm font-bold text-white shadow-sm">
                    {getInitials(emp.fullName)}
                  </div>
                  <div>
                    <h4 className="font-display text-sm font-bold text-slate-900 group-hover:text-indigo-600 dark:text-white">
                      {emp.fullName}
                    </h4>
                    <p className="text-xs text-slate-500">{emp.designationName}</p>
                  </div>
                </div>
                <StatusBadge status={emp.status} />
              </div>

              <div className="mt-4 flex flex-wrap gap-2 text-[11px] text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 dark:bg-slate-800">
                  <Building2 className="h-3 w-3 text-slate-400" /> {emp.departmentName}
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 dark:bg-slate-800">
                  <MapPin className="h-3 w-3 text-slate-400" /> {emp.locationName}
                </span>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] text-slate-500 dark:border-slate-800">
                <span className="font-mono font-semibold">{emp.employeeCode}</span>
                <span>Mgr: {emp.managerName || 'Executive'}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {viewMode === 'orgchart' && (
        <OrgChartTree nodes={orgChart} onSelectEmployeeId={handleSelectById} />
      )}

      <EmployeeDrawer
        employee={selectedEmployee}
        onClose={() => setSelectedEmployee(null)}
        onEdit={(emp) => {
          setSelectedEmployee(null);
          setEditingEmployee(emp);
          setFormOpen(true);
        }}
      />

      <EmployeeFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        editingEmployee={editingEmployee}
        departments={departments}
        designations={designations}
        locations={locations}
        shifts={shifts}
        allEmployees={employees}
        onSaved={() => {
          toast.success(
            editingEmployee ? 'Employee updated' : 'Employee onboarded',
            'Directory and reporting hierarchy refreshed.'
          );
          loadDirectory();
        }}
      />
    </div>
  );
};
