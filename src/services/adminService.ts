import { apiClient } from "./axiosClient";

export interface AdminDashboardStats {
  dailySends: number;
  weeklySends: number;
  monthlySends: number;
  yearlySends: number;
  totalAccounts: number;
  totalServices: number;
}

export interface AdminUser {
  id: string;
  email: string;
  firstname: string;
  lastname: string;
  role: string;
  enabled: boolean;
}

export interface ServiceSendStats {
  count: number;
  deleted: boolean;
}

export interface AdminUserDetail {
  id: string;
  email: string;
  firstname: string;
  lastname: string;
  totalSends: number;
  totalServices: number;
  sendsPerService: Record<string, ServiceSendStats>;
}

export interface AdminLoginPayload {
  email: string;
  password: string;
}

export interface AdminLoginResponse {
  token: string;
  message?: string;
}

export interface ChangePasswordPayload {
  oldPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

export const adminService = {
  /** Admin Login */
  login: async (payload: AdminLoginPayload): Promise<AdminLoginResponse> => {
    console.log("Admin login payload being sent to /admin/login:", { data: payload });
    return await apiClient.post<AdminLoginResponse>("/admin/login", { data: payload });
  },

  /** Dashboard Stats */
  getDashboardStats: async (): Promise<AdminDashboardStats> => {
    return await apiClient.get<AdminDashboardStats>("/admin/dashboard");
  },

  /** Admin User List */
  getUsers: async (keyword?: string): Promise<AdminUser[]> => {
    return await apiClient.get<AdminUser[]>("/admin/users", {
        params: keyword ? { keyword } : {}
    });
  },

  /** User Detail */
  getUserDetail: async (id: string): Promise<AdminUserDetail> => {
    return await apiClient.get<AdminUserDetail>(`/admin/users/${id}`);
  },

  /** Change Password */
  changePassword: async (payload: ChangePasswordPayload): Promise<void> => {
    await apiClient.post("/admin/change-password", { data: payload });
  }
};
