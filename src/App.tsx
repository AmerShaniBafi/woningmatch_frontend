import { Navigate, Route, Routes } from "react-router";
import Login from "./pages/Login/Login";
import Register from "./pages/Register/Register";
import { useAuth } from "./authorization/userAuth";

function App() {
    const { user, loading } = useAuth();

    if (loading) {
        return <p role="status">Gebruiker controleren...</p>;
    }

    const defaultPath = user ? "/dashboard" : "/login";

    return (
        <Routes>
            <Route
                path="/login"
                element={user ? <Navigate to="/dashboard" replace /> : <Login />}
            />
            <Route
                path="/register"
                element={user ? <Navigate to="/dashboard" replace /> : <Register />}
            />
            <Route
                path="/dashboard"
                element={
                    user ? (
                        <main style={{ padding: "40px" }}>
                            <h1>Welkom, {user.name}!</h1>
                            <p>E-mailadres: {user.email}</p>
                            <p>Rol: {user.role}</p>
                        </main>
                    ) : (
                        <Navigate to="/login" replace />
                    )
                }
            />
            <Route path="*" element={<Navigate to={defaultPath} replace />} />
        </Routes>
    );
}

export default App;