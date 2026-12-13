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


    // Logt de gebruiker uit.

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

            {/* Header */}

            <header className="dashboard-header">

                <Brand />

                <button
                    type="button"
                    className="logout-button"
                    onClick={handleLogout}
                    disabled={loading}
                >
                    {loading
                        ? "Bezig met uitloggen..."
                        : "Uitloggen"}
                </button>

            </header>


            {/* Dashboardinhoud */}

            <section className="dashboard-content">

                <FormAlert
                    message={error}
                    type="error"
                />

                <h1>Welkom, {user?.name}!</h1>

                <p>
                    Ontdek woningen die bij jouw wensen passen.
                </p>


                {/* Navigatiekaarten */}

                <nav
                    className="dashboard-navigation"
                    aria-label="Dashboard navigatie"
                >

                    {/* Woningaanbod */}

                    <Link
                        to="/properties"
                        className="dashboard-navigation-card"
                    >

                        <span
                            className="dashboard-card-icon"
                            aria-hidden="true"
                        >
                            ⌂
                        </span>

                        <h2>Woningaanbod</h2>

                        <p>
                            Bekijk alle beschikbare woningen
                            binnen WoningMatch.
                        </p>

                        <span className="dashboard-card-link">
                            Bekijk woningen →
                        </span>

                    </Link>


                    {/* Woonvoorkeuren */}

                    <Link
                        to="/preferences"
                        className="dashboard-navigation-card"
                    >

                        <span
                            className="dashboard-card-icon"
                            aria-hidden="true"
                        >
                            ⚙
                        </span>

                        <h2>Mijn woonvoorkeuren</h2>

                        <p>
                            Stel je persoonlijke woonvoorkeuren
                            in of pas deze aan.
                        </p>

                        <span className="dashboard-card-link">
                            Mijn voorkeuren →
                        </span>

                    </Link>


                    {/* Alleen zichtbaar voor administrators */}

                    {user?.role === "ADMIN" && (

                        <Link
                            to="/admin/properties"
                            className="dashboard-navigation-card"
                        >

                            <span
                                className="dashboard-card-icon"
                                aria-hidden="true"
                            >
                                ▤
                            </span>

                            <h2>Woningen beheren</h2>

                            <p>
                                Voeg woningen toe, wijzig
                                woninggegevens en beheer foto's.
                            </p>

                            <span className="dashboard-card-link">
                                Naar woningenbeheer →
                            </span>

                        </Link>

                    )}

                </nav>


                {/* Accountgegevens */}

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