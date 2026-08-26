import axios from 'axios';

const api = axios.create({
    baseURL: 'https://anesthesia-gate.com/api',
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

export default api;