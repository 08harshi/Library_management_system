import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:8081/api',
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Book endpoints
export const bookAPI = {
    getAllBooks: () => api.get('/books'),
    getBookById: (id) => api.get(`/books/${id}`),
    addBook: (book) => api.post('/books', book),
    updateBook: (id, book) => api.put(`/books/${id}`, book),
    deleteBook: (id) => api.delete(`/books/${id}`),
    uploadImage: (file) => {
        const formData = new FormData();
        formData.append('file', file);
        return api.post('/books/upload-image', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
    },
    addBookWithImage: (formData) => api.post('/books/add-with-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
    getImage: (base64) => base64 ? `data:image/jpeg;base64,${base64}` : null,
    clearAllBooks: () => api.delete('/books/clear'),
};

// User endpoints
export const userAPI = {
    getAllUsers: () => api.get('/users'),
    getUserById: (id) => api.get(`/users/${id}`),
    getMyProfile: () => api.get('/users/profile'),
    updateProfile: (formData) => api.put('/users/profile/update', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
    changePassword: (oldPassword, newPassword, confirmPassword) => 
        api.post('/users/change-password', null, {
            params: { oldPassword, newPassword, confirmPassword }
        }),
    getProfileImage: (base64) => base64 ? `data:image/jpeg;base64,${base64}` : null,
    deleteUser: (id) => api.delete(`/users/${id}`),
};

// Auth endpoints
export const authAPI = {
    login: (email, password, role) => api.post('/auth/login', { username: email, password, role }),
    register: (userData) => api.post('/auth/register', userData),
    forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
    resetPassword: (token, newPassword) => api.post('/auth/reset-password', { token, newPassword }),
};

// Borrow Request endpoints
export const borrowAPI = {
    createRequest: (bookId) => api.post(`/borrow-requests?bookId=${bookId}`),
    getPendingRequests: () => api.get('/borrow-requests/pending'),
    getMyRequests: () => api.get('/borrow-requests/my'),
    approveRequest: (id) => api.post(`/borrow-requests/${id}/approve`),
    rejectRequest: (id) => api.post(`/borrow-requests/${id}/reject`),
    getBorrowCount: () => api.get('/borrow-requests/count'),
};

export default api;
