import { Navigate, Outlet } from "react-router";
import { useAuth } from "../authorization/userAuth";

function AdminRoute() {

    const { user } = useAuth();

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (user.role !== "ADMIN") {
        return <Navigate to="/dashboard" replace />;
    }

    return <Outlet />;
}

export default AdminRoute;