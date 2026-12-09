import React, { useCallback, useEffect, useState } from 'react';
import { GitFork, List, Plus, Search } from 'lucide-react';
import { employeeApi } from '../api/employeeApi';
import { organizationApi } from '../api/organizationApi';
import { StatusBadge } from '../components/common/StatusBadge';
import { EmployeeDrawer } from '../components/employee/EmployeeDrawer';
import { EmployeeFormModal } from '../components/employee/EmployeeFormModal';
import { OrgChartTree } from '../components/employee/OrgChartTree';
import { useAuth } from '../context/AuthContext';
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
  const [viewMode, setViewMode] = useState<'table' | 'orgchart'>('table');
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

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, code, phone..."
              className="w-56 rounded-lg border border-slate-300 bg-white py-1.5 pl-9 pr-3 text-xs focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <select
            value={departmentId}
            onChange={(e) => setDepartmentId(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d.departmentId} value={d.departmentId}>
                {d.departmentName}
              </option>
            ))}
          </select>

          <select
            value={locationId}
            onChange={(e) => setLocationId(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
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
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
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
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="">All Types</option>
            <option value="FULL_TIME">Full Time</option>
            <option value="PART_TIME">Part Time</option>
            <option value="CONTRACT">Contract</option>
            <option value="INTERN">Intern</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-800">
            <button
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium ${
                viewMode === 'table' ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white' : 'text-slate-500'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              Directory
            </button>
            <button
              onClick={() => setViewMode('orgchart')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium ${
                viewMode === 'orgchart' ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white' : 'text-slate-500'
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
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700"
            >
              <Plus className="h-3.5 w-3.5" />
              Onboard Employee
            </button>
          )}
        </div>
      </div>

      {/* Directory Table or Org Chart */}
      {viewMode === 'table' ? (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3">Employee</th>
                  <th className="px-4 py-3">Department & Role</th>
                  <th className="px-4 py-3">Location & Shift</th>
                  <th className="px-4 py-3">Reports To</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {employees.map((emp) => (
                  <tr
                    key={emp.employeeId}
                    onClick={() => setSelectedEmployee(emp)}
                    className="cursor-pointer transition hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                          {getInitials(emp.fullName)}
                        </div>
                        <div>
                          <div className="font-semibold text-slate-900 dark:text-white">{emp.fullName}</div>
                          <div className="text-[11px] text-slate-500">
                            {emp.employeeCode} • {emp.email || emp.phone}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-800 dark:text-slate-200">{emp.designationName}</div>
                      <div className="text-[11px] text-slate-500">{emp.departmentName}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-slate-800 dark:text-slate-200">{emp.locationName}</div>
                      <div className="text-[11px] text-slate-500">{emp.shiftName}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                      {emp.managerName || <span className="text-slate-400">Executive</span>}
                    </td>
                    <td className="px-4 py-3 tabular-nums text-slate-600 dark:text-slate-300">
                      {formatDate(emp.joiningDate)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={emp.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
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
        onSaved={loadDirectory}
      />
    </div>
  );
};
