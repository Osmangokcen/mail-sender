import { apiClient } from "./axiosClient";

export interface TemplateResponse {
    id: string;
    name: string;
    content: string;
    createdAt: string;
    subject: string;
    toEmail?: string;
    toName?: string;
    fromName?: string;
    fromEmail?: string;
    replyTo?: string;
    bcc?: string;
    cc?: string;
    allowedDomains?: string[];
    autoReplyTemplateId?: string;
    saveToContacts?: boolean; // Swagger'da var
}

export interface TemplateTestRequest {
    templateId: string;
    mailConfigId?: number;
    variables?: Record<string, string>;
    testEmail?: string;
}

export interface TemplateTestResponse {
    success: boolean;
    message: string;
}

export interface CreateTemplateRequest {
    name: string;
    subject: string;
    toEmail?: string;
    toName?: string;
    fromName?: string;
    fromEmail?: string;
    replyTo?: string;
    bcc?: string;
    cc?: string;
    content: string;
    allowedDomains?: string[];
    autoReplyTemplateId?: string;
    saveToContacts?: boolean; // Swagger'da var
}

export interface UpdateTemplateRequest {
    name: string;
    subject: string;
    toEmail?: string;
    toName?: string;
    fromName?: string;
    fromEmail?: string;
    replyTo?: string;
    bcc?: string;
    cc?: string;
    content: string;
    allowedDomains?: string[];
    autoReplyTemplateId?: string;
    saveToContacts?: boolean; // Swagger'da var
}

export const templateService = {
    /** 1. Tanımlı Tüm Şablonları (Templates) Getir */
    getTemplates: async (): Promise<TemplateResponse[]> => {
        return await apiClient.get<TemplateResponse[]>("/templates");
    },

    /** 2. Yeni E-Posta Şablonu Oluştur */
    createTemplate: async (data: CreateTemplateRequest): Promise<TemplateResponse> => {
        return await apiClient.post<TemplateResponse>("/templates", { data });
    },

    /** 3. Mevcut Bir E-Posta Şablonunu Güncelle */
    updateTemplate: async (id: string, data: UpdateTemplateRequest): Promise<TemplateResponse> => {
        return await apiClient.put<TemplateResponse>(`/templates/${id}`, { data });
    },

    /** 4. Belirli Bir E-Posta Şablonunu Sil */
    deleteTemplate: async (id: string): Promise<string> => {
        return await apiClient.delete<string>(`/templates/${id}`);
    },

    /** 5. Şablona Ait Otomatik Cevaplayıcı (Auto Reply) Ayarını Güncelle */
    updateAutoReply: async (id: string, autoReplyTemplateId: string | null): Promise<TemplateResponse> => {
        return await apiClient.patch<TemplateResponse>(`/templates/${id}/auto-reply`, {
            data: { autoReplyTemplateId }
        });
    },

    /** 6. Şablonu Test Et — POST /templates/test */
    testTemplate: async (request: TemplateTestRequest): Promise<TemplateTestResponse> => {
        return await apiClient.post<TemplateTestResponse>("/templates/test", { data: request });
    }
};
