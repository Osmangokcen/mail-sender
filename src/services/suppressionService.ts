import { apiClient } from "./axiosClient";

export interface SuppressionResponse {
    id: string;
    email: string;
    reason: string;
    templateId: string;
    createdAt: string;
}

export const suppressionService = {
    /** 1. Abonelikten Çıkmış/Engellenmiş E-Posta Adresleri (Suppressions) Listesini Getir */
    getSuppressions: async (): Promise<SuppressionResponse[]> => {
        return await apiClient.get<SuppressionResponse[]>("/suppressions");
    },
    
    /** 2. Belirli Bir İptal (Suppression) Kaydını Sil (Engeli Kaldır) */
    removeSuppression: async (id: string): Promise<string> => {
        return await apiClient.delete<string>(`/suppressions/${id}`);
    },
    
    /** 3. Yeni Bir E-Posta İptal/Engel Kaydı Ekle */
    addSuppression: async (email: string, templateId: string, reason: string, token?: string): Promise<SuppressionResponse> => {
        return await apiClient.post<SuppressionResponse>("/suppressions", { 
            data: { email, templateId, reason, token } 
        });
    },
    
    /** 4. E-Posta Abonelikten Çıkma İsteğini (Unsubscribe Linkini) Doğrula */
    verifyUnsubscribe: async (email: string, templateId: string, token?: string): Promise<{ data: string, message: string }> => {
        return await apiClient.get<{ data: string, message: string }>("/suppressions/unsubscribe", {
            params: { email, templateId, token }
        });
    }
};
