import { AxiosError } from "axios";

export interface BackendErrorPayload {
    errors?: Array<{ detail?: string; message?: string }>;
    detail?: string;
    message?: string;
}

export const getErrorMessage = (error: unknown, defaultMessage: string = "Bir hata oluştu.", suppressValidation: boolean = false): string => {
    let errorMessage = defaultMessage;

    // 1. Axios Hatası Kontrolü (Ağ veya Backend Hataları)
    if (error && typeof error === 'object' && ('isAxiosError' in error || 'response' in error || 'request' in error)) {
        const axiosError = error as AxiosError<BackendErrorPayload>;

        if (axiosError.response) {
            const data = axiosError.response.data;

            // 1.1 Backend Validasyon Hataları (Dizi şeklinde gelirse)
            if (!suppressValidation && data?.errors && Array.isArray(data.errors) && data.errors.length > 0) {
                errorMessage = data.errors[0].detail || data.errors[0].message || defaultMessage;
            } 
            // 1.2 Backend Olay Detay Mesajı (data.detail)
            else if (data?.detail) {
                errorMessage = data.detail;
            } 
            // 1.3 Backend Genel Mesaj (data.message)
            else if (data?.message) {
                errorMessage = data.message;
            } 
            // 1.4 Düz Metin Formunda Hata
            else if (typeof data === "string") {
                errorMessage = data;
            }

            // Veritabanı ve Sunucu Tabanlı Teknik Hataları Filtrele
            const technicalTerms = ["JDBC", "SQL", "Hibernate", "Internal Server Error", "ConstraintViolation"];
            if (technicalTerms.some(term => errorMessage.includes(term)) || errorMessage.length > 200) {
                errorMessage = defaultMessage;
            }
        } 
        // 2. Sunucuya Ulaşılamama (Timeout/Bağlantı) Hataları
        else if (axiosError.request) {
            errorMessage = "Sunucuya erişilemiyor. Lütfen internet bağlantınızı kontrol edin.";
        } 
        // 3. Diğer Axios İç Hataları
        else {
            errorMessage = axiosError.message || defaultMessage;
        }
    } 
    // 4. Standart Javascript Hata Formatı
    else if (error instanceof Error) {
        errorMessage = error.message;
    }
    // 5. Direkt Düz Metin Şeklinde Fırlatılan Hatalar
    else if (typeof error === "string") {
        errorMessage = error;
    }

    return errorMessage;
};
