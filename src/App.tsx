import { Navigate, Route, Routes } from "react-router";

import Login from "./pages/Login/Login";
import Register from "./pages/Register/Register";
import Dashboard from "./pages/Dashboard/Dashboard";
import Preference from "./pages/Preference/Preference";

import Properties from "./pages/Property/Properties.tsx";
import PropertyDetails from "./pages/Property/PropertyDetails";
import ManageProperties from "./pages/Property/ManageProperties";
import CreateProperty from "./pages/Property/CreateProperty";
import EditProperty from "./pages/Property/EditProperty";

import ProtectedRoute from "./routes/ProtectedRoute";
import PublicRoute from "./routes/PublicRoute";
import AdminRoute from "./routes/AdminRoute";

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


            {/* Beveiligde routes voor ingelogde gebruikers */}

            <Route element={<ProtectedRoute />}>

                <Route
                    path="/dashboard"
                    element={<Dashboard />}
                />

                <Route
                    path="/preferences"
                    element={<Preference />}
                />

                <Route
                    path="/properties"
                    element={<Properties />}
                />

                <Route
                    path="/properties/:id"
                    element={<PropertyDetails />}
                />

            </Route>


            {/* Beveiligde routes voor administrators */}

            <Route element={<AdminRoute />}>

                <Route
                    path="/admin/properties"
                    element={<ManageProperties />}
                />

                <Route
                    path="/admin/properties/create"
                    element={<CreateProperty />}
                />

                <Route
                    path="/admin/properties/:id/edit"
                    element={<EditProperty />}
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