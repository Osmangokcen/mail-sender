import { apiClient } from "./axiosClient";

export interface StatisticsResponse {
    totalSent: number;
    weeklySent: number;
    monthlySent: number;
    yearlySent: number;
    templateStats: Record<string, number>;
    serviceStats: Record<string, number>;
}

export interface StatPoint {
    label: string;
    sent: number;
    failed: number;
}

export interface SendingStatsResponse {
    range: string;
    points: StatPoint[];
}

export const statisticsService = {
    /** 1. Dashboard Üzerinde Gösterilecek Temel İstatistikleri Getir — GET /statistics */
    getStatistics: async (): Promise<StatisticsResponse> => {
        return await apiClient.get<StatisticsResponse>("/statistics");
    },

    /** 2. Belirli Bir Zaman Aralığına Göre Gönderim İstatistiğini Getir — GET /statistics/sending-stats */
    getSendingStats: async (range: string = "daily"): Promise<SendingStatsResponse> => {
        return await apiClient.get<SendingStatsResponse>("/statistics/sending-stats", {
            params: { range }
        });
    }
};
