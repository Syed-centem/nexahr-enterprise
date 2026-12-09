import { axiosClient } from './axiosClient';
import {
  ApiResponse,
  LeaveBalanceDto,
  LeaveRequestDto,
  LeaveStatus,
  LeaveTypeDto,
  PagedResponse,
} from '../types/hrms';

export const leaveApi = {
  async getTypes(): Promise<LeaveTypeDto[]> {
    const res = await axiosClient.get<ApiResponse<LeaveTypeDto[]>>('/leaves/types');
    return res.data.data;
  },

  async getMyBalances(year?: number): Promise<LeaveBalanceDto[]> {
    const res = await axiosClient.get<ApiResponse<LeaveBalanceDto[]>>('/leaves/balances/my', { params: { year } });
    return res.data.data;
  },

  async getEmployeeBalances(employeeId: number, year?: number): Promise<LeaveBalanceDto[]> {
    const res = await axiosClient.get<ApiResponse<LeaveBalanceDto[]>>(`/leaves/balances/${employeeId}`, {
      params: { year },
    });
    return res.data.data;
  },

  async apply(payload: {
    leaveTypeId: number;
    startDate: string;
    endDate: string;
    halfDay?: boolean;
    reason: string;
  }): Promise<LeaveRequestDto> {
    const res = await axiosClient.post<ApiResponse<LeaveRequestDto>>('/leaves', payload);
    return res.data.data;
  },

  async getMyRequests(status?: LeaveStatus, page = 0, size = 30): Promise<PagedResponse<LeaveRequestDto>> {
    const res = await axiosClient.get<ApiResponse<PagedResponse<LeaveRequestDto>>>('/leaves/my', {
      params: { status, page, size },
    });
    return res.data.data;
  },

  async getTeamRequests(status?: LeaveStatus): Promise<LeaveRequestDto[]> {
    const res = await axiosClient.get<ApiResponse<LeaveRequestDto[]>>('/leaves/team', { params: { status } });
    return res.data.data;
  },

  async getAllRequests(status?: LeaveStatus, page = 0, size = 30): Promise<PagedResponse<LeaveRequestDto>> {
    const res = await axiosClient.get<ApiResponse<PagedResponse<LeaveRequestDto>>>('/leaves', {
      params: { status, page, size },
    });
    return res.data.data;
  },

  async review(leaveRequestId: number, approved: boolean): Promise<LeaveRequestDto> {
    const res = await axiosClient.patch<ApiResponse<LeaveRequestDto>>(`/leaves/${leaveRequestId}/review`, {
      approved,
    });
    return res.data.data;
  },

  async cancel(leaveRequestId: number): Promise<LeaveRequestDto> {
    const res = await axiosClient.patch<ApiResponse<LeaveRequestDto>>(`/leaves/${leaveRequestId}/cancel`);
    return res.data.data;
  },
};
