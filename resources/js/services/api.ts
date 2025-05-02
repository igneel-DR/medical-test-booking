import { router } from '@inertiajs/react';
import axios from 'axios';

// Axios instance for non-navigation requests
const api = axios.create({
    baseURL: '/api',
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
});

// Add token to request headers
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Handle 401 globally
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            router.visit('/login');
        }
        return Promise.reject(error);
    }
);

export const dashboardApi = {
    // These are safe to use with axios
    getTestTypes: () => api.get('/client/test-types'),
    getLaboratories: () => api.get('/laboratories'),
    getAvailableTimeSlots: (date: string, laboratoryId: number) =>
        api.get('/time-slots', { params: { date, laboratory_id: laboratoryId } }),
    getAppointments: () => api.get('/appointments'),

    // These use Inertia router for page-aware actions
    createAppointment: (data: {
        test_type_id: number;
        laboratory_id: number;
        appointment_date: string;
        appointment_time: string;
    }) => {
        return api.post('/appointments', data);
    },    

    updateAppointment: (
        id: number,
        data: {
            appointment_date?: string;
            appointment_time?: string;
            status?: 'pending' | 'confirmed' | 'cancelled' | 'completed';
        }
    ) => {
        return api.put(`/appointments/${id}`, data);
    },

    cancelAppointment: (id: number) => {
        return api.delete(`/appointments/${id}`);
    },
    
    // Function to download invoice - opens in new window
    downloadInvoice: (paymentId: number) => {
        // Using window.open for direct download instead of axios
        window.open(`/payments/${paymentId}/invoice`, '_blank');
    },
};

export default api;
