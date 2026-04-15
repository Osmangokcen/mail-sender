import { apiClient } from "./axiosClient";

export interface MailLogResponse {
    id: number;
    createdAt: string;
    status: string;
    serviceName: string;
    templateName: string;
    receiverEmail: string;
    errorMessage?: string;
    serviceType?: string;  // Swagger'da var: enum SMTP
    subject?: string;      // Swagger'da var
}

export interface EventLog {
    id: string;            // Swagger'da string (UUID)
    createdAt: string;
    apiEndpoint: string;
    statusCode: number;
    responseMessage: string;
    referrerUrl?: string;  // Swagger'da var
}

export interface PageMailLogResponse {
    data?: MailLogResponse[];
    totalPages: number;
    totalElements: number;
    pageSize: number;
    pageNumber: number;
}

export interface PageEventLogResponse {
    data?: EventLog[];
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
    onlyErrors?: boolean;  // Swagger'da var
    page?: number;
    size?: number;
}

export interface AselsendRequest {
    service_id: string;
    template_id: string;
    api_key: string;
    to?: string;
    template_params?: Record<string, string>;
    host?: string;
    port?: number;
    username?: string;
    password?: string;
    use_ssl?: boolean;
    use_auth?: boolean;
    type?: string;
}

export interface DispatchSummary {
    total: number;
    success: number;
    suppressed: number;
    failed: number;
    status: string;
    suppressedEmails?: string[];
}

export interface DemoMailRequest {
    to: string;
    subject: string;
    body: string;
    templateId?: string;
    variables?: Record<string, unknown>;
}

export const mailService = {
    /** 1. Tüm E-Posta Gönderim Geçmişini Getir */
    getHistory: async (params?: GetHistoryParams): Promise<PageMailLogResponse> => {
        return await apiClient.get<PageMailLogResponse>("/history", {
            params: {
                page: params?.page ?? 0,
                size: params?.size ?? 10,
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
                page: params?.page ?? 0,
                size: params?.size ?? 10,
                onlyErrors: params?.onlyErrors
            }
        });
    },

    /** 3. Belirtilen Şablona Göre Otomatik E-Posta Gönder (EmailJS tarzı) */
    sendMailAselsend: async (request: AselsendRequest): Promise<DispatchSummary> => {
        return await apiClient.post<DispatchSummary>("/aselsends/dispatches", { data: request });
    },

    /** 4. Geçmişteki Spesifik Bir Gönderim Kaydını Sil */
    deleteHistory: async (id: number): Promise<void> => {
        await apiClient.delete(`/history/${id}`);
    },

    /** 5. Başarısız Olan (veya Eski) Bir E-Postayı Tekrar Gönder */
    resendMail: async (id: number): Promise<void> => {
        await apiClient.post(`/history/${id}/resend`);
    },

    /** 6. Demo/Test E-Postası Gönder — POST /emails/demo-dispatches */
    sendDemoMail: async (request: DemoMailRequest): Promise<string> => {
        return await apiClient.post<string>("/emails/demo-dispatches", { data: request });
    }
};
