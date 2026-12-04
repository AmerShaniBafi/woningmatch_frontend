import { Navigate, Route, Routes } from "react-router";

import Login from "./pages/Login/Login";
import Register from "./pages/Register/Register";
import Dashboard from "./pages/Dashboard/Dashboard";
import Preference from "./pages/Preference/Preference";

import ProtectedRoute from "./routes/ProtectedRoute";
import PublicRoute from "./routes/PublicRoute";

import { useAuth } from "./authorization/userAuth";

function App() {

    const { user, loading } = useAuth();

    if (loading) {
        return <p role="status">Gebruiker controleren...</p>;
    }

    return (

        <Routes>

            {/* Publieke routes */}
            <Route element={<PublicRoute />}>

                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
                    path="/register"
                    element={<Register />}
                />

            </Route>

            {/* Beveiligde routes */}
            <Route element={<ProtectedRoute />}>

                <Route
                    path="/dashboard"
                    element={<Dashboard />}
                />

                <Route
                    path="/preferences"
                    element={<Preference />}
                />

            </Route>

            {/* Standaardroute */}
            <Route
                path="*"
                element={
                    <Navigate
                        to={user ? "/dashboard" : "/login"}
                        replace
                    />
                }
            />

        </Routes>
    );
}

export default App;