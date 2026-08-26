import axios from 'axios';

// المصدر الوحيد لعنوان الموقع. يُستخدم للـ API وللملفات الثابتة (/storage) معاً.
export const SITE_URL = 'https://anesthesia-gate.com';

const api = axios.create({
    baseURL: `${SITE_URL}/api`,
    headers: {
        'Accept': 'application/json',
    },
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('adminToken');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Pages where a 401 is an expected outcome (bad credentials / expired reset link),
// so we must not bounce the user away mid-flow.
const NO_REDIRECT_PATHS = ['/login', '/reset-password'];

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            localStorage.removeItem('adminToken');
            localStorage.removeItem('adminUserId');
            localStorage.removeItem('adminProfileId');

            if (!NO_REDIRECT_PATHS.includes(window.location.pathname)) {
                window.location.assign('/login');
            }
        }
        return Promise.reject(error);
    }
);

export default api;