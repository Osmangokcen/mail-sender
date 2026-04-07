import { apiClient } from "./axiosClient";

export interface StatisticsResponse {
    totalSent: number;
    weeklySent: number;
    monthlySent: number;
    yearlySent: number;
    templateStats: Record<string, number>;
    serviceStats: Record<string, number>;
}

export const statisticsService = {
    /** 1. Dashboard Üzerinde Gösterilecek Temel İstatistikleri Getir */
    getStatistics: async (): Promise<StatisticsResponse> => {
        return await apiClient.get<StatisticsResponse>("/statistics");
    },
};
