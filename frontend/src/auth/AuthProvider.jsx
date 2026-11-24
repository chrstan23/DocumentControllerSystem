import { useEffect, useState } from "react";
import { getMe, login as loginRequest } from "../api/api";
import { AuthContext } from "./authContext";
import { clearToken, getToken, saveToken } from "./token";

function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    
    useEffect(() => {
        if (!getToken()) {
            setLoading(false);
            return;
        }

        getMe().then(setUser)
            .catch(() => clearToken())
            .finally(() => setLoading(false));
    }, []);

    async function login(username, password) {
        const result = await loginRequest(username, password);
        saveToken(result.token);
        setUser(result.user);
    }

    function logout(){
        clearToken();
        setUser(null);
    }

    return (
        <AuthContext.Provider value={{ user, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export default AuthProvider;