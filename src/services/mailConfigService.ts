import { apiClient } from "./axiosClient";

export interface MailConfigResponse {
    id?: number;
    title: string;
    type: string;
    host?: string;
    port?: number;
    useSSL?: boolean;
    username?: string;
    default: boolean;
}

export interface MailConfigRequest {
    title: string;
    type: string;
    host?: string;
    port?: number;
    useSSL?: boolean;
    username?: string;
    password?: string;
    default: boolean;
}

export const mailConfigService = {
    /** 1. Tanımlı Tüm Mail Konfigürasyonlarını (Servis Sağlayıcıları) Getir */
    getMailConfigs: async (): Promise<MailConfigResponse[]> => {
        return await apiClient.get<MailConfigResponse[]>("/mail-configs");
    },
    
    /** 2. Yeni Bir Mail Konfigürasyonu Ekle */
    addService: async (data: MailConfigRequest): Promise<MailConfigResponse> => {
        return await apiClient.post<MailConfigResponse>("/mail-configs", { data });
    },
    
    /** 3. Mevcut Bir Mail Konfigürasyonunu Güncelle */
    updateService: async (id: number, data: MailConfigRequest): Promise<MailConfigResponse> => {
        return await apiClient.put<MailConfigResponse>(`/mail-configs/${id}`, { data });
    },
    
    /** 4. Belirli Bir Mail Konfigürasyonunu Sil */
    deleteService: async (id: number): Promise<string> => {
        return await apiClient.delete<string>(`/mail-configs/${id}`);
    },
    
    /** 5. Girilen Konfigürasyon Ayarlarının Bağlantısını Sına (SMTP Test) */
    testConnection: async (data: MailConfigRequest): Promise<string> => {
        return await apiClient.post<string>("/mail-configs/test", { data });
    }
};
