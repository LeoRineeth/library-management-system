import axios from 'axios';

// Ensure the backend URL is correct. Use window.location.hostname for robustness (though not strict for localhost)
const API_URL = 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Interceptor to add correct Authorization header
api.interceptors.request.use(
    (config) => {
        try {
            const userStr = localStorage.getItem('user');
            if (userStr) {
                const user = JSON.parse(userStr);
                // Check if user object has token property directly or nested
                // Based on authController.js: res.json({ token, user: {...} })
                // So localStorage 'user' holds { token: "...", user: {...} }
                if (user && user.token) {
                    config.headers.Authorization = `Bearer ${user.token}`;
                }
            }
        } catch (e) {
            console.error("Error parsing user from localStorage", e);
        }
        return config;
    },
    (error) => Promise.reject(error)
);

export default api;
