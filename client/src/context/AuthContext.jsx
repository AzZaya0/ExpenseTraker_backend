import { createContext, useContext, useEffect, useState } from 'react';
import api, { getToken, setToken } from '../api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(Boolean(getToken()));

    // On page load, use a saved token to fetch the current user
    useEffect(() => {
        if (!getToken()) return;
        api.get('/user')
            .then(({ data }) => setUser(data.data))
            .catch(() => setToken(null))
            .finally(() => setLoading(false));
    }, []);

    // The API client fires this when a request comes back 401
    useEffect(() => {
        const onLogout = () => setUser(null);
        window.addEventListener('auth:logout', onLogout);
        return () => window.removeEventListener('auth:logout', onLogout);
    }, []);

    const startSession = ({ user, token }) => {
        setToken(token);
        setUser(user);
        return user;
    };

    const login = async (credentials) => startSession((await api.post('/login', credentials)).data);

    const register = async (details) => startSession((await api.post('/register', details)).data);

    const logout = async () => {
        try {
            await api.post('/logout');
        } finally {
            setToken(null);
            setUser(null);
        }
    };

    return (
        <AuthContext.Provider value={{ user, setUser, loading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
