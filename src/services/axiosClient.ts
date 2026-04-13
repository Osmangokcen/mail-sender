import axios, { type AxiosRequestConfig } from 'axios';
import Cookies from 'js-cookie';
import qs from 'qs';

export const api = axios.create({
    baseURL: 'https://shaunna-gainful-kimberely.ngrok-free.dev/api/v1',
    timeout: 30000,
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json',
        'ngrok-skip-browser-warning': 'true'
    },
    paramsSerializer: (params) => {
        return qs.stringify(params, { arrayFormat: 'repeat', skipNulls: true });
    }
});

// 2. REQUEST INTERCEPTOR
api.interceptors.request.use(
    (config) => {
        const token = Cookies.get('token');
        const hasAuthHeader = config.headers && (config.headers.Authorization || config.headers.authorization);

        if (!hasAuthHeader && token) {
            const cleanToken = token.replace(/^["']|["']$/g, '').trim();

            if (config.url !== '/auth/login' && config.url !== '/auth/register') {
                if (typeof config.headers.set === 'function') {
                    config.headers.set('Authorization', `Bearer ${cleanToken}`);
                } else {
                    config.headers.Authorization = `Bearer ${cleanToken}`;
                }
            }
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// 3. RESPONSE INTERCEPTOR 
api.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        console.error("Response Error:", error.response?.status, error.config?.url, error.response?.data);
        if (error.response && error.response.status === 401) {
            const url = error.config?.url || '';
            const isSettingsEndpoint = url.includes('/settings/api-key') || url.includes('/auth/me');
            const isSettingsPage = window.location.pathname.startsWith('/settings');

            if (window.location.pathname !== '/login' && !isSettingsEndpoint && !isSettingsPage) {
                Cookies.remove('token');
                Cookies.remove('accountId');
                Cookies.remove('username');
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