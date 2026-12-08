import { useState, useEffect } from "react";
import { AuthContext } from "./AuthContext";
import { loginRequest, 
    registerRequest,
    meRequest,
    logoutRequest } from "../api/auth";

    export const AuthProvider = ({ children} ) => {
        const [user, setUser] = useState(null);
        const [loading, setLoading] = useState(() =>
        Boolean(localStorage.getItem("accessToken")));

        useEffect(() => {
            if(!localStorage.getItem("accessToken")) return;
            meRequest()
            .then(setUser)
            .catch(() => localStorage.removeItem("accessToken"))
            .finally(() => setLoading(false));
        }, []);

        const login = async(email, password) =>{
            const { accessToken, user } = await loginRequest(email,password);
            localStorage.setItem("accessToken", accessToken);
            setUser(user);
            return user;
        }

        const register = async(form) => {
            const { accessToken, user} = await registerRequest(form);
            localStorage.setItem("accessToken", accessToken);
            setUser(user);
            return user;
        }

        const logout = async() => {
            try{
                await logoutRequest();
            } finally{
                localStorage.removeItem("accessToken");
                setUser(null);
            }
        }

        return(
            <AuthContext.Provider value={{ user, loading, login, register,logout}}>
                {children}
            </AuthContext.Provider>
        )
    }