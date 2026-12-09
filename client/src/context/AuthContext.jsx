import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api, { getToken, setToken } from '../api.js';
import { clearCache } from '../queryClient.js';

const USER_KEY = 'expense-tracker-user';
const AuthContext = createContext(null);

const savedUser = () => {
    try {
        return getToken() ? JSON.parse(localStorage.getItem(USER_KEY)) : null;
    } catch {
        return null;
    }
};

export function AuthProvider({ children }) {
    // The last known user shows straight away; it is re-checked with the API in the background.
    const [user, setUserState] = useState(savedUser);
    const [loading, setLoading] = useState(() => Boolean(getToken()) && !savedUser());

    const setUser = useCallback((next) => {
        setUserState(next);
        if (next) localStorage.setItem(USER_KEY, JSON.stringify(next));
        else localStorage.removeItem(USER_KEY);
    }, []);

    const endSession = useCallback(() => {
        setToken(null);
        setUser(null);
        clearCache(); // never show one user's cached data to the next
    }, [setUser]);

    // Re-check the saved token (and refresh name/email) when the app opens
    useEffect(() => {
        if (!getToken()) return;
        api.get('/user')
            .then(({ data }) => setUser(data.data))
            .catch((error) => {
                // Only a rejected token logs out; a network blip keeps the cached session
                if (error.response?.status === 401) endSession();
            })
            .finally(() => setLoading(false));
    }, [setUser, endSession]);

    // The API client fires this when any request comes back 401
    useEffect(() => {
        window.addEventListener('auth:logout', endSession);
        return () => window.removeEventListener('auth:logout', endSession);
    }, [endSession]);

    const startSession = ({ user: next, token }) => {
        if (savedUser()?.id !== next.id) clearCache();
        setToken(token);
        setUser(next);
        return next;
    };

    const login = async (credentials) => startSession((await api.post('/login', credentials)).data);

    const register = async (details) => startSession((await api.post('/register', details)).data);

    const logout = async () => {
        try {
            await api.post('/logout');
        } finally {
            endSession();
        }
    };

    return (
        <AuthContext.Provider value={{ user, setUser, loading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
