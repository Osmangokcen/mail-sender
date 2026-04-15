import { apiClient } from "./axiosClient";

export interface SuppressionResponse {
    id: string;
    email: string;
    reason: string;
    templateId: string;
    createdAt: string;
}

export interface SuppressionRequest {
    email: string;
    templateId?: string;
    reason?: string;
}

export interface UnsubscribeConfirmRequest {
    email: string;
    templateId?: string;
    token?: string;
    reason?: string;
}

export const suppressionService = {
    /** 1. Abonelikten Çıkmış/Engellenmiş E-Posta Adresleri Listesini Getir */
    getSuppressions: async (templateId?: string): Promise<SuppressionResponse[]> => {
        return await apiClient.get<SuppressionResponse[]>("/suppressions", {
            params: templateId ? { templateId } : {}
        });
    },

    /** 2. Belirli Bir İptal (Suppression) Kaydını Sil (Engeli Kaldır) */
    removeSuppression: async (id: string): Promise<string> => {
        return await apiClient.delete<string>(`/suppressions/${id}`);
    },

    /** 3. Yeni Bir E-Posta İptal/Engel Kaydı Ekle */
    addSuppression: async (email: string, templateId?: string, reason?: string): Promise<SuppressionResponse> => {
        return await apiClient.post<SuppressionResponse>("/suppressions", {
            data: { email, templateId, reason }
        });
    },

    /** 4. E-Posta Abonelikten Çıkma Bağlantısını Doğrula (token ile) — GET /suppressions/unsubscribe */
    verifyUnsubscribe: async (email: string, templateId: string, token?: string): Promise<{ data: string; message: string }> => {
        return await apiClient.get<{ data: string; message: string }>("/suppressions/unsubscribe", {
            params: { email, templateId, token }
        });
    },

    /** 5. Abonelikten Çıkma İsteğini Onayla — POST /suppressions/unsubscribe/confirm */
    confirmUnsubscribe: async (request: UnsubscribeConfirmRequest): Promise<string> => {
        return await apiClient.post<string>("/suppressions/unsubscribe/confirm", request);
    }
};
