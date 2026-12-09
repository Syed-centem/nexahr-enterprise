import { axiosClient } from './axiosClient';
import {
  ApiResponse,
  EmployeeDto,
  EmployeeStatus,
  EmploymentType,
  OrgChartNodeDto,
  PagedResponse,
} from '../types/hrms';

export interface EmployeeQueryParams {
  search?: string;
  departmentId?: number;
  locationId?: number;
  status?: EmployeeStatus | '';
  employmentType?: EmploymentType | '';
  page?: number;
  size?: number;
}

export interface CreateEmployeePayload {
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  departmentId: number;
  designationId: number;
  locationId: number;
  shiftId: number;
  managerId?: number | null;
  employmentType: EmploymentType;
  joiningDate: string;
  initialRole?: string;
  initialPassword?: string;
}

export interface UpdateEmployeePayload {
  firstName: string;
  lastName: string;
  phone: string;
  departmentId: number;
  designationId: number;
  locationId: number;
  shiftId: number;
  managerId?: number | null;
  employmentType: EmploymentType;
  status: EmployeeStatus;
}

export const employeeApi = {
  async list(params: EmployeeQueryParams): Promise<PagedResponse<EmployeeDto>> {
    const cleaned = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null)
    );
    const res = await axiosClient.get<ApiResponse<PagedResponse<EmployeeDto>>>('/employees', { params: cleaned });
    return res.data.data;
  },

  async getById(id: number): Promise<EmployeeDto> {
    const res = await axiosClient.get<ApiResponse<EmployeeDto>>(`/employees/${id}`);
    return res.data.data;
  },

  async getOrgChart(): Promise<OrgChartNodeDto[]> {
    const res = await axiosClient.get<ApiResponse<OrgChartNodeDto[]>>('/employees/org-chart');
    return res.data.data;
  },

  async getMyTeam(): Promise<EmployeeDto[]> {
    const res = await axiosClient.get<ApiResponse<EmployeeDto[]>>('/employees/my-team');
    return res.data.data;
  },

  async create(payload: CreateEmployeePayload): Promise<EmployeeDto> {
    const res = await axiosClient.post<ApiResponse<EmployeeDto>>('/employees', payload);
    return res.data.data;
  },

  async update(id: number, payload: UpdateEmployeePayload): Promise<EmployeeDto> {
    const res = await axiosClient.put<ApiResponse<EmployeeDto>>(`/employees/${id}`, payload);
    return res.data.data;
  },

  async updateMyProfile(payload: { firstName: string; lastName: string; phone: string }): Promise<EmployeeDto> {
    const res = await axiosClient.put<ApiResponse<EmployeeDto>>('/employees/me', payload);
    return res.data.data;
  },
};
