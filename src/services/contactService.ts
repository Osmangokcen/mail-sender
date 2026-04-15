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

/** Swagger: ContactSubmitRequest → { name*, email*, category*, apiKey*, phone?, type? } */
export interface ContactSubmitRequest {
    name: string;
    email: string;
    category: string;
    apiKey: string;
    phone?: string;
    type?: string;
}

export const contactService = {
    /** 1. Tüm Rehber Kayıtlarını Getir — GET /contacts */
    getContacts: async (): Promise<ContactResponse[]> => {
        return await apiClient.get<ContactResponse[]>("/contacts");
    },

    /** 2. Yeni Bir Rehber/İletişim Formu Kaydı Gönder — POST /contacts/submit */
    submitContactForm: async (data: ContactSubmitRequest): Promise<string> => {
        return await apiClient.post<string>("/contacts/submit", { data });
    },

    /** 3. Rehber Kaydını Sil — DELETE /contacts/{id} */
    deleteContact: async (id: string): Promise<string> => {
        return await apiClient.delete<string>(`/contacts/${id}`);
    }
};
