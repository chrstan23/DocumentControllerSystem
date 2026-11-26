import { Navigate } from "react-router";
import { useAuth } from "../auth/authContext";
import AccessDeniedPage from "../pages/AccessDeniedPage";

function RequireRole({ roles, children}) {
    const { user, loading } = useAuth();

    if (loading) {
        return <p>Loading...</p>;
    }

    if (!user){
        return <Navigate to="/login" replace/>
    }

    if (!roles.includes(user.role)){
        return <AccessDeniedPage />
    }

    return children;
}

export default RequireRole;