import { apiClient } from "./axiosClient";

/** Swagger: ContactResponse */
export interface ContactResponse {
    id: string;
    email: string;
    name: string;
    lastTemplateName?: string;
    category: string;
    createdAt: string;
    updatedAt: string;
}

/** Swagger: ContactSubmitRequest → Yeni EmailJS Mimari İsteği: { apiKey*, templateId*, variables* } */
export interface ContactSubmitRequest {
    apiKey: string;
    templateId: string;
    variables: Record<string, any>;
}

export const contactService = {
    /** 1. Tüm Rehber Kayıtlarını Getir — GET /contacts */
    getContacts: async (): Promise<ContactResponse[]> => {
        return await apiClient.get<ContactResponse[]>("/contacts");
    },

    /** 2. YENİ: Dış Siteden Dinamik Şablon Gönderimi — POST /dispatches/external */
    submitContactForm: async (data: ContactSubmitRequest): Promise<string> => {
        return await apiClient.post<string>("/dispatches/external", { data });
    },

    /** 3. Rehber Kaydını Sil — DELETE /contacts/{id} */
    deleteContact: async (id: string): Promise<string> => {
        return await apiClient.delete<string>(`/contacts/${id}`);
    }
};
