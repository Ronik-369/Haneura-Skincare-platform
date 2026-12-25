import axios from 'axios';

// REACT_APP_API_URL is injected at build time by react-scripts.
// - Local dev:  reads from frontend/.env  → http://localhost:5001/api
// - Production: reads from frontend/.env.production → https://haneura-api.onrender.com/api
//   (or from Netlify dashboard env var if set there)
//
// If the variable is somehow missing, we surface a clear warning instead of
// silently hitting localhost (which would fail in production with no error message).
const baseURL = process.env.REACT_APP_API_URL;
if (!baseURL) {
    console.error(
        '[API] REACT_APP_API_URL is not set. ' +
        'Add it to frontend/.env (local) or Netlify environment variables (production).'
    );
}

const API = axios.create({
    baseURL: baseURL || 'http://localhost:5001/api',
    timeout: 30000, // 30s — covers Render free-tier cold start (~20-25s); fails fast after that
});

// Request interceptor — attach JWT token from localStorage
API.interceptors.request.use((config) => {
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));
    if (userInfo && userInfo.token) {
        config.headers.Authorization = `Bearer ${userInfo.token}`;
    }
    return config;
});

// Response interceptor — on 401, clear session and redirect to login
API.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            localStorage.clear();
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// --- Named API helpers ---

export const postSkinAnalysis = (answers) =>
    API.post('/skin-analysis', { answers });

export const getAdminStats = () =>
    API.get('/admin/stats');

export const loginUser = (credentials) =>
    API.post('/auth/login', credentials);

export const registerUser = (userData) =>
    API.post('/auth/register', userData);

export const getDoctors = () =>
    API.get('/doctors');

export const getDoctorById = (id) =>
    API.get(`/doctors/details/${id}`);

export const getProducts = () =>
    API.get('/products');

export const getJournals = () =>
    API.get('/journals');

export const getFAQs = () =>
    API.get('/faqs');

export const getUserConsultations = () =>
    API.get('/consultations/user');

export const getDoctorConsultations = () =>
    API.get('/consultations');

export const bookConsultation = (data) =>
    API.post('/consultations', data);

export const updateConsultationStatus = (id, data) =>
    API.put(`/consultations/${id}`, data);

export const createProduct = (data) =>
    API.post('/products', data);

export const deleteProduct = (id) =>
    API.delete(`/products/${id}`);

export const createJournal = (data) =>
    API.post('/journals', data);

export const approveJournal = (id) =>
    API.put(`/journals/${id}/approve`);

export const deleteJournal = (id) =>
    API.delete(`/journals/${id}`);

export const createFAQ = (data) =>
    API.post('/faqs', data);

export const deleteFAQ = (id) =>
    API.delete(`/faqs/${id}`);

export const createDoctor = (data) =>
    API.post('/admin/doctors', data);

export const deleteDoctor = (id) =>
    API.delete(`/admin/doctors/${id}`);

export default API;
