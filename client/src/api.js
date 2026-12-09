import axios from 'axios';

const TOKEN_KEY = 'expense-tracker-token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) =>
    token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY);

const api = axios.create({
    baseURL: `${import.meta.env.VITE_API_URL ?? ''}/api`,
    headers: { Accept: 'application/json' },
});

// Send the Sanctum token with every request
api.interceptors.request.use((config) => {
    const token = getToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

// If the token has expired or been revoked, log the user out
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401 && getToken()) {
            setToken(null);
            window.dispatchEvent(new Event('auth:logout'));
        }
        return Promise.reject(error);
    },
);

/** Laravel validation errors as { field: 'first message' } */
export function validationErrors(error) {
    const errors = error.response?.status === 422 ? error.response.data.errors ?? {} : {};
    return Object.fromEntries(Object.entries(errors).map(([field, messages]) => [field, messages[0]]));
}

/** A readable message for any failed request */
export function errorMessage(error) {
    if (error.response?.status === 429) return 'Too many attempts. Please wait a minute and try again.';
    return error.response?.data?.message ?? 'Something went wrong. Please try again.';
}

export default api;
