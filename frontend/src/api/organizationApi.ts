import { axiosClient } from './axiosClient';
import {
  ApiResponse,
  DepartmentDto,
  DesignationDto,
  OfficeLocationDto,
  OrganizationSummaryDto,
  ShiftDto,
} from '../types/hrms';

export const organizationApi = {
  async getSummary(): Promise<OrganizationSummaryDto> {
    const res = await axiosClient.get<ApiResponse<OrganizationSummaryDto>>('/organization/summary');
    return res.data.data;
  },

  async createDepartment(departmentName: string): Promise<DepartmentDto> {
    const res = await axiosClient.post<ApiResponse<DepartmentDto>>('/organization/departments', { departmentName });
    return res.data.data;
  },

  async createDesignation(designationName: string): Promise<DesignationDto> {
    const res = await axiosClient.post<ApiResponse<DesignationDto>>('/organization/designations', { designationName });
    return res.data.data;
  },

  async createLocation(locationName: string, address: string): Promise<OfficeLocationDto> {
    const res = await axiosClient.post<ApiResponse<OfficeLocationDto>>('/organization/locations', {
      locationName,
      address,
    });
    return res.data.data;
  },

  async getShifts(): Promise<ShiftDto[]> {
    const res = await axiosClient.get<ApiResponse<ShiftDto[]>>('/shifts');
    return res.data.data;
  },

  async createShift(payload: {
    shiftName: string;
    startTime: string;
    endTime: string;
    graceMinutes: number;
  }): Promise<ShiftDto> {
    const res = await axiosClient.post<ApiResponse<ShiftDto>>('/shifts', payload);
    return res.data.data;
  },
};
