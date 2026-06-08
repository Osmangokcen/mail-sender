import { apiClient } from "./axiosClient";
import Cookies from 'js-cookie';

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  token: string;
  password: string;
}

export interface RegisterPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface PasswordChangePayload {
  oldPassword: string;
  newPassword: string;
}

export interface RegisterResponse {
  message: string;
  email: string;
}

/** Swagger: LoginResponse → { token, user: { name, role } } */
export interface LoginResponse {
  token: string;
  user: {
    name: string;
    role: string;
  };
}

/** Swagger: AccountResponse → { id (string), firstName, lastName, email, notificationEmail, role } */
export interface AccountInfoResponse {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  notificationEmail?: string;
  role: string;
}

export const authService = {
  /** 1. Kayıt Ol (Register) */
  register: async (payload: RegisterPayload): Promise<RegisterResponse> => {
    const backendPayload = {
      firstName: payload.firstName,
      lastName: payload.lastName,
      email: payload.email,
      password: payload.password
    };
    return await apiClient.post<RegisterResponse>("/auth/register", { data: backendPayload });
  },

  /** 2. Giriş Yap (Login) */
  login: async (payload: LoginPayload): Promise<LoginResponse> => {
    return await apiClient.post<LoginResponse>("/auth/login", { data: payload });
  },

  /** 3. Geçerli Oturumu ve Hesabı Getir (Me) */
  getCurrentAccount: async (token?: string): Promise<AccountInfoResponse> => {
    const activeToken = (token || Cookies.get('token') || '').replace(/^[\"']|[\"']$/g, '').trim();
    const config = activeToken ? { headers: { Authorization: `Bearer ${activeToken}` } } : {};
    return await apiClient.get<AccountInfoResponse>("/auth/me", config);
  },

  /** 4. Şifremi Unuttum E-postası Talebi */
  forgotPassword: async (payload: ForgotPasswordPayload): Promise<void> => {
    await apiClient.post("/auth/forgot-password", null, {
      params: { email: payload.email }
    });
  },

  /** 5. Şifreyi Sıfırla (Güncelle) */
  resetPassword: async (payload: ResetPasswordPayload): Promise<void> => {
    const backendPayload = { token: payload.token, newPassword: payload.password };
    await apiClient.post("/auth/reset-password", { data: backendPayload });
  },

  /** 6. E-Posta Kaydını Doğrula */
  verifyEmail: async (code: string): Promise<string> => {
    return await apiClient.get<string>("/auth/verify", { params: { code } });
  },

  /** 7. OTP (İki Aşamalı) Doğrulama Kodu Onayı */
  verifyOtp: async (token: string, code: string): Promise<string> => {
    return await apiClient.post<string>("/auth/verify-otp", {
      data: { token, otp: code }
    });
  },

  /** 8. Profil Bilgilerini (Ad/Soyad) Güncelle — PUT /auth/profile */
  updateProfile: async (firstName: string, lastName: string): Promise<string> => {
    return await apiClient.put<string>("/auth/profile", { data: { firstName, lastName } });
  },

  /** 9. Şifre Değiştir — PUT /auth/change-password */
  changePassword: async (payload: PasswordChangePayload): Promise<string> => {
    return await apiClient.put<string>("/auth/change-password", { data: payload });
  },

  toggle2FA: async (enabled: boolean): Promise<string> => {
    return await apiClient.put<string>("/auth/2fa", { data: enabled });
  },

  /** 11. Admin Doğrudan Şifre Sıfırlama (Token Gerektirmez) — POST /auth/admin-direct-reset */
  adminDirectReset: async (email: string, newPassword: string): Promise<void> => {
    const backendPayload = { 
      email, 
      newPassword 
    };
    await apiClient.post("/auth/admin-direct-reset", { data: backendPayload });
  }
};
