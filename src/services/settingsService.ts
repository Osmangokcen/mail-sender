import { apiClient } from "./axiosClient";

export interface ProfileUpdateRequest {
    firstName: string;
    lastName: string;
}

export const settingsService = {
    /** 1. Profil Bilgilerini (Ad/Soyad) Güncelle */
    updateProfile: async (data: ProfileUpdateRequest): Promise<string> => {
        return await apiClient.put<string>("/auth/profile", { data });
    },

    /** 2. İki Aşamalı Doğrulamayı (2FA) Aç veya Kapat */
    toggle2FA: async (enabled: boolean): Promise<string> => {
        return await apiClient.post<string>("/settings/2fa", null, {
            params: { enabled }
        });
    },

    /** 3. Yeni Bir API Anahtarı (Key) Üret */
    generateApiKey: async (): Promise<string> => {
        return await apiClient.post<string>("/settings/api-key");
    },

    /** 4. Mevcut API Anahtarını Getir */
    getApiKey: async (): Promise<string> => {
        return await apiClient.get<string>("/settings/api-key");
    }
};
