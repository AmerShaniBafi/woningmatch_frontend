
import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import { isAxiosError } from "axios";

import { useAuth } from "../../authorization/userAuth";

import AuthLayout from "../../components/AuthLayout";
import PasswordInput from "../../components/PasswordInput";
import FormAlert from "../../components/FormAlert";

import { getApiErrorMessage } from "../../utils/ApiError";

function Login() {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const { login, authError } = useAuth();

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {

        event.preventDefault();

        setError("");
        setLoading(true);

        try {

            await login(email, password);

        } catch (error: unknown) {

            if (
                isAxiosError(error) &&
                error.response?.status === 401
            ) {
                setError("Ongeldig e-mailadres of wachtwoord.");
            } else {
                setError(getApiErrorMessage(error));
            }

        } finally {

            setLoading(false);
        }
    };

    return (
        <AuthLayout
            eyebrow="WELKOM TERUG"
            title={<>Fijn dat je er <span>weer bent.</span></>}
            subtitle="Log in en ontdek welke woningen het beste aansluiten bij jouw wensen."
            visualTag="✦ SLIMMER WONINGEN VINDEN"
            visualTitle={<>Een woning die <em>écht</em> bij je past.</>}
            visualDescription="Geen eindeloos zoeken. Ontdek woningen die passen bij jouw persoonlijke woonvoorkeuren."
            previewLabel="JOUW IDEALE MATCH"
            previewTitle="Jouw wensen, jouw thuis."
            previewDescription="Persoonlijk · Slim · Overzichtelijk"
        >

            <form
                className="auth-form"
                onSubmit={handleSubmit}
            >

                <div className="form-field">

                    <label htmlFor="email">
                        E-mailadres
                    </label>

                    <input
                        id="email"
                        type="email"
                        placeholder="naam@voorbeeld.nl"
                        value={email}
                        onChange={(event) =>
                            setEmail(event.target.value)
                        }
                        autoComplete="email"
                        required
                    />

                </div>

                <PasswordInput
                    id="password"
                    label="Wachtwoord"
                    value={password}
                    onChange={setPassword}
                    placeholder="Vul je wachtwoord in"
                    autoComplete="current-password"
                />

                <FormAlert
                    message={error || authError}
                    type="error"
                />

                <button
                    className="auth-submit"
                    type="submit"
                    disabled={loading}
                >
                    {loading
                        ? "Bezig met inloggen..."
                        : "Inloggen →"}
                </button>

            </form>

            <p className="auth-switch">
                Nog geen account?{" "}
                <Link to="/register">
                    Maak een account aan
                </Link>
            </p>

        </AuthLayout>
    );
}

export default Login;
