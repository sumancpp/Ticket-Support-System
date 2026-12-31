import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/axios";

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = sessionStorage.getItem("token");

        if (!token) {
            setLoading(false);
            return;
        }

        api
            .get("/auth/me")
            .then((response) => {
                setUser(response.data.data);
            })
            .catch(() => {
                sessionStorage.removeItem("token");
                setUser(null);
            })
            .finally(() => {
                setLoading(false);
            });
    }, []);

    const login = (token, userData) => {
        sessionStorage.setItem("token", token);
        setUser(userData);
    };

    const loginWithGoogle = async (idToken) => {
        const response = await api.post("/auth/google", { idToken });
        const { token, user: userData } = response.data.data;
        login(token, userData);
        return userData;
    };

    const logout = () => {
        sessionStorage.removeItem("token");
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, loginWithGoogle, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}