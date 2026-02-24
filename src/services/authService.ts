import { api as apiClient } from "./axiosClient";
export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  token: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}


export interface LoginResponse {
  token: string;
  user: {
    name: string;
    role: string;
  };
}

export const authService = {
  // Kayıt Ol
  register: async (payload: RegisterPayload): Promise<void> => {

    const nameParts = payload.fullName.trim().split(/\s+/);
    const firstName = nameParts[0];
    const lastName = nameParts.slice(1).join(" ") || ".";

    const backendPayload = {
      firstName: firstName,
      lastName: lastName,
      email: payload.email,
      password: payload.password
    };

    await apiClient.post("/auth/register", { data: backendPayload });
  },

  // Giriş Yap
  login: async (payload: LoginPayload): Promise<LoginResponse> => {

    const response = await apiClient.post<{ data: LoginResponse }>("/auth/login", { data: payload });
    return response.data.data;
  },

  forgotPassword: async (payload: ForgotPasswordPayload): Promise<void> => {
    // Swagger'a göre parametre 'query' olarak gönderilmelidir. (POST /api/v1/auth/forgot-password?email=...)
    await apiClient.post("/auth/forgot-password", null, {
      params: { email: payload.email }
    });
  },

  resetPassword: async (payload: ResetPasswordPayload): Promise<void> => {
    const backendPayload = {
      token: payload.token,
      newPassword: payload.password
    };

    await apiClient.post("/auth/reset-password", { data: backendPayload });
  },

  // Email Doğrulama (Kayıt için)
  verifyEmail: async (code: string): Promise<string> => {
    const response = await apiClient.get<any>("/auth/verify", {
      params: { code }
    });
    return response.data?.message || response.data;
  },

  // Şifre Sıfırlama için OTP Doğrulama
  verifyOtp: async (token: string, code: string): Promise<string> => {
    const response = await apiClient.post<any>("/auth/verify-otp", {
      data: { token, otp: code }
    });
    return response.data?.message || response.data;
  }
};
