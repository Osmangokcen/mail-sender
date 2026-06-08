import axios, { type AxiosRequestConfig } from 'axios';
import Cookies from 'js-cookie';
import qs from 'qs';

export const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    timeout: 30000,
    withCredentials: false,
    headers: {
        'Content-Type': 'application/json',
    },
    paramsSerializer: (params) => {
        return qs.stringify(params, { arrayFormat: 'repeat', skipNulls: true });
    }
});

// 2. REQUEST INTERCEPTOR
api.interceptors.request.use(
    (config) => {
        const adminToken = Cookies.get('admin_token');
        const userToken = Cookies.get('token');
        
        // URL bazlı token seçimi
        const isAdminRequest = config.url?.includes('/admin');
        const token = isAdminRequest ? (adminToken || userToken) : (userToken || adminToken);
        const hasAuthHeader = config.headers && (config.headers.Authorization || config.headers.authorization);

        if (!hasAuthHeader && token) {
            const cleanToken = token.replace(/^["']|["']$/g, '').trim();
            const isAuthEndpoint = config.url?.includes('/auth/login') || config.url?.includes('/auth/register') || config.url?.includes('/admin/login');
            
            if (!isAuthEndpoint) {
                config.headers.set('Authorization', `Bearer ${cleanToken}`);
            }
        }

        // Seçili organizasyon kodunu her isteğe ekle
        const selectedOrgCode = Cookies.get('selectedOrgCode');
        if (selectedOrgCode) {
            config.headers.set('X-Org-Code', selectedOrgCode);
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// 3. RESPONSE INTERCEPTOR 
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status;
        const url = error.config?.url || '';

        if (status === 401 || status === 403) {
            const isAdminPath = window.location.pathname.startsWith('/admin') || url.includes('/admin');
            const isLoginRequest = url.includes('/login');

            if (isAdminPath && !isLoginRequest) {
                Cookies.remove('admin_token');
                // Yetki hatası durumunda admin girişe yönlendir
                if (window.location.pathname !== '/admin') {
                    window.location.href = '/admin';
                }
            } else if (!isAdminPath && !isLoginRequest) {
                Cookies.remove('token');
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

// Backend standard wrapper interface
interface BackendResponse<T> {
    data?: T;
    message?: string;
    error?: string;
}

export const apiClient = {
    get: async <T>(url: string, config?: AxiosRequestConfig): Promise<T> => {
        const response = await api.get<BackendResponse<T> | T>(url, config);
        const responseData = response.data as Record<string, unknown>;
        return (responseData && responseData.data !== undefined) ? responseData.data as T : response.data as T;
    },
    post: async <T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> => {
        const response = await api.post<BackendResponse<T> | T>(url, data, config);
        const responseData = response.data as Record<string, unknown>;
        return (responseData && responseData.data !== undefined) ? responseData.data as T : response.data as T;
    },
    put: async <T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> => {
        const response = await api.put<BackendResponse<T> | T>(url, data, config);
        const responseData = response.data as Record<string, unknown>;
        return (responseData && responseData.data !== undefined) ? responseData.data as T : response.data as T;
    },
    patch: async <T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> => {
        const response = await api.patch<BackendResponse<T> | T>(url, data, config);
        const responseData = response.data as Record<string, unknown>;
        return (responseData && responseData.data !== undefined) ? responseData.data as T : response.data as T;
    },
    delete: async <T>(url: string, config?: AxiosRequestConfig): Promise<T> => {
        const response = await api.delete<BackendResponse<T> | T>(url, config);
        const responseData = response.data as Record<string, unknown>;
        return (responseData && responseData.data !== undefined) ? responseData.data as T : response.data as T;
    }
};