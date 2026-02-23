import axios from 'axios';
import Cookies from 'js-cookie';


export const api = axios.create({
    baseURL: 'https://shaunna-gainful-kimberely.ngrok-free.dev/api/v1',
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
        'ngrok-skip-browser-warning': 'true',
    }
});

// 2. REQUEST (İSTEK) INTERCEPTOR
api.interceptors.request.use(
    (config) => {
        const token = Cookies.get('token');

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// 3. RESPONSE (YANIT) INTERCEPTOR 
api.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {

        if (error.response && error.response.status === 401) {

            Cookies.remove('token');
            localStorage.removeItem('username');
            window.location.href = '/login';
        }

        return Promise.reject(error);
    }
);