export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'LOCKED';
export type EmployeeStatus = 'ACTIVE' | 'INACTIVE' | 'RESIGNED' | 'TERMINATED';
export type EmploymentType = 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERN';
export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'HALF_DAY' | 'ON_LEAVE';
export type TimesheetStatus = 'SUBMITTED' | 'APPROVED' | 'REJECTED';
export type LeaveStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
export type PayrollStatus = 'DRAFT' | 'PROCESSED' | 'PAID';

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors?: Record<string, string>;
  timestamp: string;
}

export interface PagedResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface UserSessionInfo {
  userId: number;
  employeeId: number;
  employeeCode: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  departmentName: string;
  designationName: string;
  locationName: string;
  shiftName: string;
  managerId: number | null;
  managerName: string | null;
  status: UserStatus;
  lastLoginAt: string | null;
  roles: string[];
  permissions: string[];
}

export interface LoginResponse {
  accessToken: string;
  expiresAt: string;
  user: UserSessionInfo;
}

export interface DemoAccountInfo {
  role: string;
  label: string;
  email: string;
  fullName: string;
  designation: string;
}

export interface EmployeeDto {
  employeeId: number;
  employeeCode: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string | null;
  phone: string;
  departmentId: number;
  departmentName: string;
  designationId: number;
  designationName: string;
  locationId: number;
  locationName: string;
  shiftId: number;
  shiftName: string;
  managerId: number | null;
  managerName: string | null;
  employmentType: EmploymentType;
  joiningDate: string;
  status: EmployeeStatus;
}

export interface OrgChartNodeDto {
  employeeId: number;
  employeeCode: string;
  fullName: string;
  departmentName: string;
  designationName: string;
  locationName: string;
  status: EmployeeStatus;
  managerId: number | null;
  directReports: OrgChartNodeDto[];
}

export interface DepartmentDto {
  departmentId: number;
  departmentName: string;
}

export interface DesignationDto {
  designationId: number;
  designationName: string;
}

export interface OfficeLocationDto {
  locationId: number;
  locationName: string;
  address: string;
}

export interface OrganizationSummaryDto {
  departments: DepartmentDto[];
  designations: DesignationDto[];
  locations: OfficeLocationDto[];
}

export interface ShiftDto {
  shiftId: number;
  shiftName: string;
  startTime: string;
  endTime: string;
  graceMinutes: number;
}

export interface AttendanceRecordDto {
  attendanceId: number;
  employeeId: number;
  employeeCode: string;
  employeeName: string;
  departmentName: string;
  attendanceDate: string;
  checkIn: string | null;
  checkOut: string | null;
  status: AttendanceStatus;
  overtimeMinutes: number;
}

export interface TodayAttendanceStatusDto {
  date: string;
  shift: ShiftDto;
  record: AttendanceRecordDto | null;
  checkedIn: boolean;
  checkedOut: boolean;
}

export interface TimesheetDto {
  timesheetId: number;
  employeeId: number;
  employeeCode: string;
  employeeName: string;
  departmentName: string;
  workDate: string;
  taskDescription: string;
  hoursWorked: number;
  status: TimesheetStatus;
  reviewedById: number | null;
  reviewedByName: string | null;
  createdAt: string;
}

export interface LeaveTypeDto {
  leaveTypeId: number;
  leaveName: string;
  daysPerYear: number;
  isPaid: boolean;
}

export interface LeaveBalanceDto {
  balanceId: number;
  employeeId: number;
  leaveTypeId: number;
  leaveName: string;
  isPaid: boolean;
  balanceYear: number;
  allocatedDays: number;
  usedDays: number;
  remainingDays: number;
}

export interface LeaveRequestDto {
  leaveRequestId: number;
  employeeId: number;
  employeeCode: string;
  employeeName: string;
  departmentName: string;
  leaveTypeId: number;
  leaveName: string;
  isPaid: boolean;
  startDate: string;
  endDate: string;
  totalDays: number;
  reason: string;
  status: LeaveStatus;
  reviewedById: number | null;
  reviewedByName: string | null;
  createdAt: string;
}

export interface EmployeeSalaryDto {
  salaryId: number;
  employeeId: number;
  employeeCode: string;
  employeeName: string;
  departmentName: string;
  designationName: string;
  basicSalary: number;
  houseAllowance: number;
  travelAllowance: number;
  pfDeduction: number;
  insuranceDeduction: number;
  monthlyGrossBase: number;
  monthlyNetEstimate: number;
}

export interface PayrollRecordDto {
  payrollId: number;
  employeeId: number;
  employeeCode: string;
  employeeName: string;
  departmentName: string;
  designationName: string;
  locationName: string;
  payrollMonth: string;
  basicSalary: number;
  allowanceAmount: number;
  incentiveAmount: number;
  overtimeAmount: number;
  taxAmount: number;
  pfAmount: number;
  insuranceAmount: number;
  loanAmount: number;
  unpaidLeaveAmount: number;
  grossSalary: number;
  totalDeductions: number;
  netSalary: number;
  status: PayrollStatus;
  paidAt: string | null;
  createdAt: string;
}

export interface DashboardSummaryDto {
  totalActiveEmployees: number;
  attendanceRatePercent: number;
  leaveBalanceRemaining: number;
  pendingTeamApprovals: number;
  monthlyPayrollOutflow: number;
  latestPayrollMonth: string;
  departmentHeadcounts: { departmentName: string; count: number }[];
  attendanceSeries: {
    date: string;
    presentCount: number;
    lateCount: number;
    onLeaveCount: number;
    overtimeMinutes: number;
  }[];
  payrollBreakdown: { category: string; amount: number }[];
}

export interface PermissionDto {
  permissionId: number;
  permissionCode: string;
}

export interface RoleDto {
  roleId: number;
  roleName: string;
  permissions: string[];
}

export interface RbacMatrixResponse {
  roles: RoleDto[];
  permissions: PermissionDto[];
}

export interface UserAccountDto {
  userId: number;
  employeeId: number;
  employeeCode: string;
  fullName: string;
  email: string;
  departmentName: string;
  designationName: string;
  status: UserStatus;
  lastLoginAt: string | null;
  roles: string[];
}
