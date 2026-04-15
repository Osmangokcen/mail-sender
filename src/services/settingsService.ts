import { apiClient } from "./axiosClient";

export interface ProfileUpdateRequest {
    firstName: string;
    lastName: string;
}

export interface PasswordChangeRequest {
    oldPassword: string;
    newPassword: string;
}

export const settingsService = {
    /** 1. Profil Bilgilerini (Ad/Soyad) Güncelle — PUT /settings/profile */
    updateProfile: async (data: ProfileUpdateRequest): Promise<string> => {
        return await apiClient.put<string>("/settings/profile", { data });
    },

    /** 2. Şifre Değiştir — PUT /settings/password */
    changePassword: async (data: PasswordChangeRequest): Promise<string> => {
        return await apiClient.put<string>("/settings/password", { data });
    },

    /** 3. İki Aşamalı Doğrulamayı (2FA) Aç veya Kapat — POST /settings/2fa?enabled= */
    toggle2FA: async (enabled: boolean): Promise<string> => {
        return await apiClient.post<string>("/settings/2fa", null, {
            params: { enabled }
        });
    }
};
