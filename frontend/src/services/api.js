import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export const UPLOADS_BASE = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

const api = axios.create({
    baseURL: API_BASE,
    headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Handle 401 - refresh token or logout
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const original = error.config;
        if (error.response?.status === 401 && !original._retry) {
            original._retry = true;
            const refreshToken = localStorage.getItem('refresh_token');
            if (refreshToken) {
                try {
                    const res = await axios.post(`${API_BASE}/auth/refresh`, {}, {
                        headers: { Authorization: `Bearer ${refreshToken}` },
                    });
                    localStorage.setItem('access_token', res.data.access_token);
                    original.headers.Authorization = `Bearer ${res.data.access_token}`;
                    return api(original);
                } catch {
                    localStorage.clear();
                    window.location.href = '/login';
                }
            }
        }
        return Promise.reject(error);
    }
);

/** Helper: build full URL for uploaded files */
export const getUploadUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    return `${UPLOADS_BASE}${path}`;
};

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const authAPI = {
    register: (data) => api.post('/auth/register', data),
    login: (data) => api.post('/auth/login', data),
    me: () => api.get('/auth/me'),
};

// ─── Users ────────────────────────────────────────────────────────────────────
export const usersAPI = {
    getDoctors: () => api.get('/users/doctors'),
    getPatients: () => api.get('/users/patients'),
    getUser: (id) => api.get(`/users/${id}`),
    updateUser: (id, data) => api.put(`/users/${id}`, data),
    deleteUser: (id) => api.delete(`/users/${id}`),
    uploadProfileImage: (id, formData) => api.post(`/users/${id}/profile-image`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    }),
};

// ─── Appointments ─────────────────────────────────────────────────────────────
export const appointmentsAPI = {
    getAll: () => api.get('/appointments/'),
    getOne: (id) => api.get(`/appointments/${id}`),
    create: (data) => api.post('/appointments/', data),
    update: (id, data) => api.put(`/appointments/${id}`, data),
    cancel: (id) => api.delete(`/appointments/${id}`),
    getAvailableSlots: (doctorId, date) => api.get(`/appointments/available-slots?doctor_id=${doctorId}&date=${date}`),
};

// ─── Prescriptions ────────────────────────────────────────────────────────────
export const prescriptionsAPI = {
    getAll: () => api.get('/prescriptions/'),
    getOne: (id) => api.get(`/prescriptions/${id}`),
    create: (data) => api.post('/prescriptions/', data),
    update: (id, data) => api.put(`/prescriptions/${id}`, data),
    delete: (id) => api.delete(`/prescriptions/${id}`),
};

// ─── Medications / Orders ─────────────────────────────────────────────────────
export const medicationsAPI = {
    getOrders: () => api.get('/medications/orders'),
    getOrder: (id) => api.get(`/medications/orders/${id}`),
    createOrder: (data) => api.post('/medications/orders', data),
    updateOrder: (id, data) => api.put(`/medications/orders/${id}`, data),
    cancelOrder: (id) => api.delete(`/medications/orders/${id}`),
    createPaymentIntent: (data) => api.post('/medications/payment/create-intent', data),
};

// ─── Medical History ──────────────────────────────────────────────────────────
export const medicalHistoryAPI = {
    getAll: (patientId) => api.get(`/medical-history/${patientId ? `?patient_id=${patientId}` : ''}`),
    getOne: (id) => api.get(`/medical-history/${id}`),
    create: (data) => api.post('/medical-history/', data),
    update: (id, data) => api.put(`/medical-history/${id}`, data),
    archive: (id) => api.delete(`/medical-history/${id}`),
    uploadFile: (formData) => api.post('/medical-history/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    }),
};

// ─── Feedback ─────────────────────────────────────────────────────────────────
export const feedbackAPI = {
    getAll: (params) => api.get('/feedback/', { params }),
    getSummary: (doctorId) => api.get(`/feedback/summary${doctorId ? `?doctor_id=${doctorId}` : ''}`),
    create: (data) => api.post('/feedback/', data),
    update: (id, data) => api.put(`/feedback/${id}`, data),
    delete: (id) => api.delete(`/feedback/${id}`),
};

// ─── Emergency Contacts ───────────────────────────────────────────────────────
export const emergencyContactsAPI = {
    getAll: () => api.get('/emergency-contacts/'),
    getOne: (id) => api.get(`/emergency-contacts/${id}`),
    create: (data) => api.post('/emergency-contacts/', data),
    update: (id, data) => api.put(`/emergency-contacts/${id}`, data),
    delete: (id) => api.delete(`/emergency-contacts/${id}`),
};

// ─── Diagnostics (AI) ─────────────────────────────────────────────────────────
export const diagnosticsAPI = {
    analyze: (formData) => api.post('/diagnostics/analyze', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    }),
    getNearbyHospitals: (lat, lon) => api.get(`/diagnostics/nearby-hospitals?lat=${lat}&lon=${lon}`),
    getHistory: (patientId) => api.get(`/diagnostics/history${patientId ? `?patient_id=${patientId}` : ''}`),
    getOne: (id) => api.get(`/diagnostics/${id}`),
    getStats: () => api.get('/diagnostics/stats'),
};

// ─── Suppliers ────────────────────────────────────────────────────────────────
export const suppliersAPI = {
    getAll: (category) => api.get(`/suppliers/${category ? `?category=${category}` : ''}`),
    getOne: (id) => api.get(`/suppliers/${id}`),
    create: (data) => api.post('/suppliers/', data),
    update: (id, data) => api.put(`/suppliers/${id}`, data),
    deactivate: (id) => api.delete(`/suppliers/${id}`),
    getProducts: (supplierId) => api.get(`/suppliers/${supplierId}/products`),
    addProduct: (supplierId, data) => api.post(`/suppliers/${supplierId}/products`, data),
    getOrders: () => api.get('/suppliers/orders'),
    createOrder: (data) => api.post('/suppliers/orders', data),
    updateOrder: (id, data) => api.put(`/suppliers/orders/${id}`, data),
    getInsights: () => api.get('/suppliers/insights'),
};

// ─── Notifications ────────────────────────────────────────────────────────────
export const notificationsAPI = {
    getAll: (unreadOnly = false) => api.get(`/notifications/${unreadOnly ? '?unread=true' : ''}`),
    markRead: (id) => api.put(`/notifications/${id}/read`),
    markAllRead: () => api.put('/notifications/read-all'),
    delete: (id) => api.delete(`/notifications/${id}`),
};

// ─── Profiles ─────────────────────────────────────────────────────────────────
export const profilesAPI = {
    getPatientProfile: (userId) => api.get(`/profiles/patient/${userId}`),
    updatePatientProfile: (userId, data) => api.put(`/profiles/patient/${userId}`, data),
    getDoctorProfile: (userId) => api.get(`/profiles/doctor/${userId}`),
    updateDoctorProfile: (userId, data) => api.put(`/profiles/doctor/${userId}`, data),
    listDoctors: () => api.get('/profiles/doctors'),
};

// ─── Admin ────────────────────────────────────────────────────────────────────
export const adminAPI = {
    getAllUsers: () => api.get('/users/'),
    updateUser: (id, data) => api.put(`/users/${id}`, data),
    deleteUser: (id) => api.delete(`/users/${id}`),
    broadcastNotification: (data) => api.post('/notifications/broadcast', data),
    getAuditLogs: () => api.get('/users/audit-logs'),
};

export default api;
