import axios from "axios";

const BASE_URL = "https://shaunna-gainful-kimberely.ngrok-free.dev/api/v1";


const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
    "ngrok-skip-browser-warning": "true",
  },
});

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

    // Frontend'den gelen "fullName" bilgisini boşluğa göre ayırıyoruz.
    const nameParts = payload.fullName.trim().split(" ");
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

    const response = await apiClient.post<any>("/auth/login", { data: payload });
    return response.data.data;
  },

  forgotPassword: async (payload: ForgotPasswordPayload): Promise<void> => {

    await apiClient.post("/auth/forgot-password", { data: payload });
  },

  resetPassword: async (payload: ResetPasswordPayload): Promise<void> => {

    await apiClient.post("/auth/reset-password", { data: payload });
  },

  // Email Doğrulama
  verifyEmail: async (code: string): Promise<string> => {
    const response = await apiClient.get<any>("/auth/verify", {
      params: { code }
    });
    return response.data?.message || response.data;
  }
};
