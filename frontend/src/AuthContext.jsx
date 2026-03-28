import { createContext, useContext, useState, useEffect } from 'react';
import authService from './api/authService';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const storedUser = authService.getCurrentUser();
        if (storedUser) {
            setUser(storedUser);
        }
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        const data = await authService.login(email, password);
        setUser(data);
        return data;
    };

    const register = async (name, email, password) => {
        const data = await authService.register(name, email, password);
        setUser(data);
        return data;
    };

    const logout = () => {
        authService.logout();
        setUser(null);
    };

    const oauthSuccess = (token) => {
        // We'll need to fetch user info after oauth success or handle it differently
        // For simplicity, let's assume the backend returns user info in the token or we can fetch it
        // In a real app, you'd decode the JWT or hit a /me endpoint
        localStorage.setItem('token', token);
        // Let's set a minimal user object for now
        const minimalUser = { token, role: 'CLIENT' }; // Defaulting to CLIENT
        localStorage.setItem('user', JSON.stringify(minimalUser));
        setUser(minimalUser);
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout, oauthSuccess }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
