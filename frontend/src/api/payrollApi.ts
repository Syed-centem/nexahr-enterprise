import { axiosClient } from './axiosClient';
import {
  ApiResponse,
  DashboardSummaryDto,
  EmployeeSalaryDto,
  PagedResponse,
  PayrollRecordDto,
  PayrollStatus,
} from '../types/hrms';

export const payrollApi = {
  async getDashboardSummary(): Promise<DashboardSummaryDto> {
    const res = await axiosClient.get<ApiResponse<DashboardSummaryDto>>('/dashboard/summary');
    return res.data.data;
  },

  async getAllSalaries(): Promise<EmployeeSalaryDto[]> {
    const res = await axiosClient.get<ApiResponse<EmployeeSalaryDto[]>>('/payroll/salaries');
    return res.data.data;
  },

  async getMySalary(): Promise<EmployeeSalaryDto> {
    const res = await axiosClient.get<ApiResponse<EmployeeSalaryDto>>('/payroll/salaries/my');
    return res.data.data;
  },

  async getEmployeeSalary(employeeId: number): Promise<EmployeeSalaryDto> {
    const res = await axiosClient.get<ApiResponse<EmployeeSalaryDto>>(`/payroll/salaries/${employeeId}`);
    return res.data.data;
  },

  async upsertSalary(
    employeeId: number,
    payload: {
      basicSalary: number;
      houseAllowance: number;
      travelAllowance: number;
      pfDeduction: number;
      insuranceDeduction: number;
    }
  ): Promise<EmployeeSalaryDto> {
    const res = await axiosClient.put<ApiResponse<EmployeeSalaryDto>>(`/payroll/salaries/${employeeId}`, payload);
    return res.data.data;
  },

  async generateMonthly(year: number, month: number): Promise<{
    payrollMonth: string;
    generatedCount: number;
    skippedExistingCount: number;
  }> {
    const res = await axiosClient.post<
      ApiResponse<{ payrollMonth: string; generatedCount: number; skippedExistingCount: number }>
    >('/payroll/generate', { year, month });
    return res.data.data;
  },

  async getMyPayslips(page = 0, size = 20): Promise<PagedResponse<PayrollRecordDto>> {
    const res = await axiosClient.get<ApiResponse<PagedResponse<PayrollRecordDto>>>('/payroll/my', {
      params: { page, size },
    });
    return res.data.data;
  },

  async listAll(params: {
    employeeId?: number;
    payrollMonth?: string;
    status?: PayrollStatus;
    page?: number;
    size?: number;
  }): Promise<PagedResponse<PayrollRecordDto>> {
    const cleaned = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
    );
    const res = await axiosClient.get<ApiResponse<PagedResponse<PayrollRecordDto>>>('/payroll', { params: cleaned });
    return res.data.data;
  },

  async updateAdjustments(
    payrollId: number,
    payload: { incentiveAmount: number; taxAmount: number; loanAmount: number }
  ): Promise<PayrollRecordDto> {
    const res = await axiosClient.patch<ApiResponse<PayrollRecordDto>>(`/payroll/${payrollId}/adjustments`, payload);
    return res.data.data;
  },

  async transitionStatus(payrollId: number, status: PayrollStatus): Promise<PayrollRecordDto> {
    const res = await axiosClient.patch<ApiResponse<PayrollRecordDto>>(`/payroll/${payrollId}/status`, { status });
    return res.data.data;
  },
};
