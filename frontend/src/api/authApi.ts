import { axiosClient } from './axiosClient';
import { ApiResponse, DemoAccountInfo, LoginResponse, UserSessionInfo } from '../types/hrms';

export const authApi = {
  async login(email: string, password: string): Promise<LoginResponse> {
    const res = await axiosClient.post<ApiResponse<LoginResponse>>('/auth/login', { email, password });
    return res.data.data;
  },

  async logout(): Promise<void> {
    await axiosClient.post('/auth/logout');
  },

  async me(): Promise<UserSessionInfo> {
    const res = await axiosClient.get<ApiResponse<UserSessionInfo>>('/auth/me');
    return res.data.data;
  },

  async getDemoAccounts(): Promise<DemoAccountInfo[]> {
    const res = await axiosClient.get<ApiResponse<DemoAccountInfo[]>>('/auth/demo-accounts');
    return res.data.data;
  },

  async invalidateAllSessions(): Promise<{ revokedTokensCount: number }> {
    const res = await axiosClient.post<ApiResponse<{ revokedTokensCount: number }>>('/auth/sessions/invalidate-all');
    return res.data.data;
  },
};
