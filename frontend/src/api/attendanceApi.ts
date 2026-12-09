import { axiosClient } from './axiosClient';
import {
  ApiResponse,
  AttendanceRecordDto,
  PagedResponse,
  TimesheetDto,
  TimesheetStatus,
  TodayAttendanceStatusDto,
} from '../types/hrms';

export const attendanceApi = {
  async getToday(): Promise<TodayAttendanceStatusDto> {
    const res = await axiosClient.get<ApiResponse<TodayAttendanceStatusDto>>('/attendance/today');
    return res.data.data;
  },

  async checkIn(): Promise<AttendanceRecordDto> {
    const res = await axiosClient.post<ApiResponse<AttendanceRecordDto>>('/attendance/check-in');
    return res.data.data;
  },

  async checkOut(): Promise<AttendanceRecordDto> {
    const res = await axiosClient.post<ApiResponse<AttendanceRecordDto>>('/attendance/check-out');
    return res.data.data;
  },

  async getMyAttendance(startDate?: string, endDate?: string): Promise<AttendanceRecordDto[]> {
    const res = await axiosClient.get<ApiResponse<AttendanceRecordDto[]>>('/attendance/my', {
      params: { startDate, endDate },
    });
    return res.data.data;
  },

  async listAll(params: {
    employeeId?: number;
    startDate?: string;
    endDate?: string;
    page?: number;
    size?: number;
  }): Promise<PagedResponse<AttendanceRecordDto>> {
    const res = await axiosClient.get<ApiResponse<PagedResponse<AttendanceRecordDto>>>('/attendance', { params });
    return res.data.data;
  },

  async submitTimesheet(payload: {
    workDate: string;
    taskDescription: string;
    hoursWorked: number;
  }): Promise<TimesheetDto> {
    const res = await axiosClient.post<ApiResponse<TimesheetDto>>('/timesheets', payload);
    return res.data.data;
  },

  async getMyTimesheets(status?: TimesheetStatus): Promise<TimesheetDto[]> {
    const res = await axiosClient.get<ApiResponse<TimesheetDto[]>>('/timesheets/my', { params: { status } });
    return res.data.data;
  },

  async getTeamTimesheets(status?: TimesheetStatus): Promise<TimesheetDto[]> {
    const res = await axiosClient.get<ApiResponse<TimesheetDto[]>>('/timesheets/team', { params: { status } });
    return res.data.data;
  },

  async reviewTimesheet(timesheetId: number, approved: boolean): Promise<TimesheetDto> {
    const res = await axiosClient.patch<ApiResponse<TimesheetDto>>(`/timesheets/${timesheetId}/review`, { approved });
    return res.data.data;
  },
};
