import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

// Add token to every request
api.interceptors.request.use((config) => {
    const token = sessionStorage.getItem("token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

// Handle unauthorized requests
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const isAuthenticationRequest =
            /\/auth\/(login|register)\/?$/.test(error.config?.url || "");

        if (error.response?.status === 401 && !isAuthenticationRequest) {
            sessionStorage.removeItem("token");
            window.location.href = "/login";
        }

        return Promise.reject(error);
    }
);

export default api;