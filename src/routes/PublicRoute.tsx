
import { Navigate, Outlet } from "react-router";
import { useAuth } from "../authorization/userAuth";

function PublicRoute() {

    const { user } = useAuth();

    if (user) {
        return <Navigate to="/dashboard" replace />;
    }

    return <Outlet />;
}

export default PublicRoute;
