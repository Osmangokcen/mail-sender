import { apiClient } from "./axiosClient";
import Cookies from "js-cookie";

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
  rememberMe?: boolean;
}

/** Swagger: LoginResponse → { token, user: { name, role } } */
export interface AdminLoginResponse {
  token: string;
  user?: {
    name: string;
    role: string;
  };
}

export interface AdminChangePasswordPayload {
  oldPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

export const adminService = {
  /** Admin Login — POST /admin/login */
  login: async (payload: AdminLoginPayload): Promise<AdminLoginResponse> => {
    const response = await apiClient.post<AdminLoginResponse>("/admin/login", { data: payload });
    
    if (response.token) {
        // Çakışmayı önlemek için normal kullanıcı token'ını temizle
        Cookies.remove("token");
        Cookies.remove("username");
        Cookies.remove("accountId");
        
        // Yeni admin token'ını kaydet (Senkron olarak)
        Cookies.set("admin_token", response.token, { 
            expires: payload.rememberMe ? 30 : 1,
            path: '/'
        });
    }
    
    return response;
  },

  /** Dashboard Stats — GET /admin/dashboard */
  getDashboardStats: async (): Promise<AdminDashboardStats> => {
    return await apiClient.get<AdminDashboardStats>("/admin/dashboard");
  },

  /** Admin User List — GET /admin/users?keyword= */
  getUsers: async (keyword?: string): Promise<AdminUser[]> => {
    return await apiClient.get<AdminUser[]>("/admin/users", {
      params: keyword ? { keyword } : {}
    });
  },

  /** User Detail — GET /admin/users/{id} */
  getUserDetail: async (id: string): Promise<AdminUserDetail> => {
    return await apiClient.get<AdminUserDetail>(`/admin/users/${id}`);
  },

  /** Change Password — POST /admin/change-password */
  changePassword: async (payload: AdminChangePasswordPayload): Promise<void> => {
    await apiClient.post("/admin/change-password", { data: payload });
  }
};
