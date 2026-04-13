import { apiClient } from "@/services/axiosClient";

export interface ContactResponse {
    id: string;
    email: string;
    name: string;
    lastTemplateName?: string;
    category: string;
    createdAt?: string;
    updatedAt?: string;
}

export interface ContactSubmitRequest {
    apiKey: string;
    name: string;
    email: string;
    category: string;
}

export const contactService = {
    /** 1. Backend API'den Rehber Listesini (Contacts) getirir */
    getContacts: async (): Promise<ContactResponse[]> => {
        return await apiClient.get<ContactResponse[]>("/contacts");
    },

    /** 2. Form Üzerinden Yeni Bir Rehber Kaydı Gönderir */
    submitContactForm: async (data: ContactSubmitRequest): Promise<void> => {
        await apiClient.post("/contacts/submit", { data });
    },

    // İletişim Formu / Rehber Kaydını Siler
    deleteContact: async (id: string): Promise<void> => {
        await apiClient.delete(`/contacts/${id}`);
    }
};
