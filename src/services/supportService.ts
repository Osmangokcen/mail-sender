import { apiClient } from "./axiosClient";

export interface SupportTicketRequest {
    name: string;
    email: string;
    phone?: string;
    reason: string;
}

export const supportService = {
    /** 
     * Kullanıcının (veya organizasyon yöneticisinin) sisteme destek bileti (ticket) açması.
     * Gönderilen mesaj sistemin kendi ayarlarıyla yöneticisine (Admin'e) iletilir.
     */
    submitTicket: async (request: SupportTicketRequest): Promise<string> => {
        const response = await apiClient.post<{ data: string, message?: string }>("/support/tickets", { data: request });
        return response.data;
    }
};
