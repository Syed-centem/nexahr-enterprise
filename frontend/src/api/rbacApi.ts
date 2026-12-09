import { axiosClient } from './axiosClient';
import { ApiResponse, RbacMatrixResponse, RoleDto, UserAccountDto, UserStatus } from '../types/hrms';

export const rbacApi = {
  async getMatrix(): Promise<RbacMatrixResponse> {
    const res = await axiosClient.get<ApiResponse<RbacMatrixResponse>>('/admin/rbac/matrix');
    return res.data.data;
  },

  async togglePermission(roleId: number, permissionId: number, enabled: boolean): Promise<RoleDto> {
    const res = await axiosClient.put<ApiResponse<RoleDto>>(
      `/admin/rbac/roles/${roleId}/permissions/${permissionId}`,
      { enabled }
    );
    return res.data.data;
  },

  async listUsers(): Promise<UserAccountDto[]> {
    const res = await axiosClient.get<ApiResponse<UserAccountDto[]>>('/admin/rbac/users');
    return res.data.data;
  },

  async updateUserStatus(userId: number, status: UserStatus): Promise<UserAccountDto> {
    const res = await axiosClient.patch<ApiResponse<UserAccountDto>>(`/admin/rbac/users/${userId}/status`, { status });
    return res.data.data;
  },

  async updateUserRoles(userId: number, roleNames: string[]): Promise<UserAccountDto> {
    const res = await axiosClient.put<ApiResponse<UserAccountDto>>(`/admin/rbac/users/${userId}/roles`, { roleNames });
    return res.data.data;
  },
};
