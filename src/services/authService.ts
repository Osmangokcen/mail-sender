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
}

export interface RegisterResponse {
  message: string;
  email: string;
}

export interface LoginResponse {
  token: string;
  user: {
    firstName: string;
    lastName: string;
    role: string;
  };
}

export interface AccountInfoResponse {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  is2faEnabled?: boolean;
  apiKey?: string;
  publicKey?: string;
  privateKey?: string;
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
    const activeToken = (token || Cookies.get('token') || '').replace(/^["']|["']$/g, '').trim();
    const config = activeToken ? { headers: { Authorization: `Bearer ${activeToken}` } } : {};
    return await apiClient.get<AccountInfoResponse>("/auth/me", config);
  },

  /** 4. Şifreleme (API) Anahtarlarını Yenile */
  refreshKeys: async (): Promise<AccountInfoResponse> => {
    return await apiClient.post<AccountInfoResponse>("/accounts/keys");
  },

  /** 5. Şifremi Unuttum E-postası Talebi */
  forgotPassword: async (payload: ForgotPasswordPayload): Promise<void> => {
    await apiClient.post("/auth/forgot-password", null, {
      params: { email: payload.email }
    });
  },

  /** 6. Şifreyi Sıfırla (Güncelle) */
  resetPassword: async (payload: ResetPasswordPayload): Promise<void> => {
    const backendPayload = { token: payload.token, newPassword: payload.password };
    await apiClient.post("/auth/reset-password", { data: backendPayload });
  },

  /** 7. E-Posta Kaydını Doğrula */
  verifyEmail: async (code: string): Promise<string> => {
    return await apiClient.get<string>("/auth/verify", { params: { code } });
  },

  /** 8. OTP (İki Aşamalı) Doğrulama Kodu Onayı */
  verifyOtp: async (token: string, code: string): Promise<string> => {
    return await apiClient.post<string>("/auth/verify-otp", {
      data: { token, otp: code }
    });
  }
};
