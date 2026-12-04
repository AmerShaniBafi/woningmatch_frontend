import { useState } from "react";
import { Link } from "react-router";

import { useAuth } from "../../authorization/userAuth";
import { getApiErrorMessage } from "../../utils/ApiError";

import Brand from "../../components/Brand";
import FormAlert from "../../components/FormAlert";

import "./Dashboard.css";

function Dashboard() {

    const { user, logout } = useAuth();

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogout = async () => {

        setError("");
        setLoading(true);

        try {

            await logout();

        } catch (error: unknown) {

            setError(getApiErrorMessage(error));

        } finally {

            setLoading(false);
        }
    };

    return (

        <main className="dashboard">

            <header className="dashboard-header">

                <Brand />

                <button
                    className="logout-button"
                    onClick={handleLogout}
                    disabled={loading}
                >
                    {loading
                        ? "Bezig met uitloggen..."
                        : "Uitloggen"}
                </button>

            </header>

            <section className="dashboard-content">

                <FormAlert
                    message={error}
                    type="error"
                />

                <h1>Welkom, {user?.name}!</h1>

                <p>
                    Ontdek woningen die bij jouw wensen passen.
                </p>

                <div className="user-card">

                    <h2>Mijn woonvoorkeuren</h2>

                    <p>
                        Stel je woonvoorkeuren in en geef aan
                        welke woningkenmerken je belangrijk vindt.
                    </p>

                    <Link
                        to="/preferences"
                        className="logout-button"
                        style={{
                            display: "inline-block",
                            textDecoration: "none"
                        }}
                    >
                        Mijn voorkeuren beheren
                    </Link>

                </div>

                <div className="user-card">

                    <h2>Mijn account</h2>

                    <p>Naam: {user?.name}</p>

                    <p>E-mailadres: {user?.email}</p>

                    <p>Rol: {user?.role}</p>

                </div>

            </section>

        </main>
    );
}

export default Dashboard;