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

export interface AdminOrganizationDTO {
  id: string;
  name: string;
  orgCode: string;
  adminEmail: string;
  totalServices: number;
  totalSends: number;
}

export interface AdminServiceUsageDTO {
  count: number;
  deleted: boolean;
}

export interface AdminOrganizationDetailDTO {
  id: string;
  name: string;
  orgCode: string;
  logoPath?: string;
  adminEmail: string;
  totalSends: number;
  totalServices: number;
  sendsPerService: Record<string, AdminServiceUsageDTO>;
  sendsPerUser: Record<string, number>;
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

  /** Admin Organization List — GET /admin/organizations?keyword= */
  getOrganizations: async (keyword?: string): Promise<AdminOrganizationDTO[]> => {
    return await apiClient.get<AdminOrganizationDTO[]>("/admin/organizations", {
      params: keyword ? { keyword } : {}
    });
  },

  /** Organization Detail — GET /admin/organizations/{id} */
  getOrganizationDetail: async (id: string): Promise<AdminOrganizationDetailDTO> => {
    return await apiClient.get<AdminOrganizationDetailDTO>(`/admin/organizations/${id}`);
  },

  /** Change Password — POST /admin/change-password */
  changePassword: async (payload: AdminChangePasswordPayload): Promise<void> => {
    await apiClient.post("/admin/change-password", { data: payload });
  }
};
