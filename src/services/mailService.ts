import { apiClient } from "./axiosClient";

export interface MailLogResponse {
    id: number;
    createdAt: string;
    status: string;
    serviceName: string;
    templateName: string;
    receiverEmail: string;
    errorMessage?: string;
}

export interface EventLog {
    id: number;
    createdAt: string;
    apiEndpoint: string;
    statusCode: number;
    responseMessage: string;
}

export interface PageMailLogResponse {
    data?: MailLogResponse[];
    content?: MailLogResponse[];
    totalPages: number;
    totalElements: number;
    pageSize: number;
    pageNumber: number;
}

export interface PageEventLogResponse {
    data?: EventLog[];
    content?: EventLog[];
    totalPages: number;
    totalElements: number;
    pageSize: number;
    pageNumber: number;
}

export interface GetHistoryParams {
    status?: "PENDING" | "OK" | "FAILED";
    serviceName?: string;
    templateName?: string;
    page?: number;
    size?: number;
}

export interface GetEventsParams {
    page?: number;
    size?: number;
}

export interface AselsendRequest {
    service_id: string;
    template_id: string;
    user_id: string;
    private_key?: string;
    template_params?: Record<string, string>;
    type?: string;
}

export interface AselsendDispatchResponse {
    total: number;
    success: number;
    suppressed: number;
    failed: number;
    status: string;
    message: string;
    suppressedEmails?: string[];
}

export const mailService = {
    /** 1. Tüm E-Posta Gönderim Geçmişini Getir */
    getHistory: async (params?: GetHistoryParams): Promise<PageMailLogResponse> => {
        return await apiClient.get<PageMailLogResponse>("/history", {
            params: {
                page: params?.page || 0,
                size: params?.size || 10,
                status: params?.status,
                serviceName: params?.serviceName,
                templateName: params?.templateName
            }
        });
    },

    /** 2. Sistem ve API Temelli Olayları (Events) Getir */
    getEvents: async (params?: GetEventsParams): Promise<PageEventLogResponse> => {
        return await apiClient.get<PageEventLogResponse>("/events", {
            params: {
                page: params?.page || 0,
                size: params?.size || 10
            }
        });
    },

    /** 3. Belirtilen Şablona Göre Otomatik E-Posta Gönder */
    sendMailAselsend: async (request: AselsendRequest): Promise<AselsendDispatchResponse> => {
        return await apiClient.post<AselsendDispatchResponse>("/aselsends/dispatches", { data: request });
    },

    /** 4. Geçmişteki Spesifik Bir Gönderim Kaydını Sil */
    deleteHistory: async (id: number): Promise<void> => {
        await apiClient.delete(`/history/${id}`);
    },

    /** 5. Başarısız Olan (veya Eski) Bir E-Postayı Tekrar Gönder */
    resendMail: async (id: number): Promise<void> => {
        await apiClient.post(`/history/${id}/resend`);
    }
};
