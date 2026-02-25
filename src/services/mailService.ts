import { api as apiClient } from "./axiosClient";
import type { MailLogResponse } from "@/routes/_app/email-history";

export interface PageMailLogResponse {
    content: MailLogResponse[];
    totalPages: number;
    totalElements: number;
    size: number;
    number: number;
}

export interface EventLogResponse {
    id: number;
    createdAt: string;
    apiEndpoint: string;
    statusCode: number;
    responseMessage: string;
}

export interface PageEventLogResponse {
    content: EventLogResponse[];
    totalPages: number;
    totalElements: number;
    size: number;
    number: number;
}

export interface GetHistoryParams {
    accountId?: number;
    status?: "PENDING" | "OK" | "FAILED";
    serviceName?: string;
    templateName?: string;
    page?: number;
    size?: number;
}

export interface GetEventsParams {
    accountId?: number;
    page?: number;
    size?: number;
}

export const mailService = {
    // Email Geçmişini Getir
    getHistory: async (params?: GetHistoryParams): Promise<PageMailLogResponse> => {
        // Swagger'a göre query parametreleri eklendi
        const response = await apiClient.get<PageMailLogResponse | { data: PageMailLogResponse }>("/history", {
            params: {
                page: params?.page || 0,
                size: params?.size || 10,
                status: params?.status,
                serviceName: params?.serviceName,
                templateName: params?.templateName,
                accountId: params?.accountId
            }
        });

        // axiosClient.ts üzerinden gelen response yapısına göre ayarlıyoruz
        // Swagger'dan gelen veri genelde doğrudan objeye veya data.data içine sarılı gelir.
        return 'data' in response.data ? response.data.data : response.data;
    },

    // Olayları Getir (swagger endpoint: /api/v1/events)
    getEvents: async (params?: GetEventsParams): Promise<PageEventLogResponse> => {
        const response = await apiClient.get<PageEventLogResponse | { data: PageEventLogResponse }>("/events", {
            params: {
                page: params?.page || 0,
                size: params?.size || 10,
                accountId: params?.accountId
            }
        });

        return 'data' in response.data ? response.data.data : response.data;
    }
};
