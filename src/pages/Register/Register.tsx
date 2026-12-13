
import {
    useState,
    type FormEvent,
    type ChangeEvent
} from "react";

import { Link } from "react-router";
import { isAxiosError } from "axios";

import { accountService } from "../../services/AccountService";
import type { RegisterDTO } from "../../contracts/Account/RegisterDTO";

import AuthLayout from "../../components/AuthLayout";
import PasswordInput from "../../components/PasswordInput";
import FormAlert from "../../components/FormAlert";

import { getApiErrorMessage } from "../../utils/ApiError";

import "./Register.css";

const initialFormData: RegisterDTO = {
    name: "",
    dateOfBirth: "",
    location: "",
    email: "",
    password: ""
};

function Register() {

    const [formData, setFormData] =
        useState<RegisterDTO>(initialFormData);

    const [confirmPassword, setConfirmPassword] = useState("");

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    // Berekent de laatst toegestane geboortedatum.
    const maximumDate = new Date();

    maximumDate.setFullYear(
        maximumDate.getFullYear() - 16
    );

    const maxDateOfBirth = [
        maximumDate.getFullYear(),
        String(maximumDate.getMonth() + 1).padStart(2, "0"),
        String(maximumDate.getDate()).padStart(2, "0")
    ].join("-");

    const handleChange = (
        event: ChangeEvent<HTMLInputElement>
    ) => {

        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {

        event.preventDefault();

        setError("");
        setSuccess("");

        if (formData.password.length < 8) {

            setError(
                "Het wachtwoord moet minimaal 8 tekens bevatten."
            );

            return;
        }

        if (formData.password !== confirmPassword) {

            setError("De wachtwoorden komen niet overeen.");

            return;
        }

        if (formData.dateOfBirth > maxDateOfBirth) {

            setError("Je moet minimaal 16 jaar oud zijn.");

            return;
        }

        setLoading(true);

        try {

            await accountService.register(formData);

            setSuccess(
                "Je account is succesvol aangemaakt! Je kunt nu inloggen."
            );

            setFormData(initialFormData);
            setConfirmPassword("");

        } catch (error: unknown) {

            if (
                isAxiosError(error) &&
                error.response?.status === 409
            ) {
                setError("Dit e-mailadres is al in gebruik.");
            } else {
                setError(getApiErrorMessage(error));
            }

        } finally {

            setLoading(false);
        }
    };

    return (
        <AuthLayout
            eyebrow="BEGIN JE ZOEKTOCHT"
            title={<>Vind jouw <span>nieuwe thuis.</span></>}
            subtitle="Maak gratis een account aan en ontdek woningen die aansluiten bij jouw wensen."
            visualTag="✦ JOUW WOONWENSEN CENTRAAL"
            visualTitle={<>Jouw zoektocht. <em>Onze match.</em></>}
            visualDescription="Stel jouw persoonlijke woonvoorkeuren in en ontdek welke woningen het beste bij je passen."
            previewLabel="WONINGMATCH"
            previewTitle="Meer dan alleen zoeken."
            previewDescription="Ontdek woningen op basis van jouw wensen."
            contentClassName="register-content"
        >

            <form
                className="auth-form"
                onSubmit={handleSubmit}
            >

                <div className="form-field">

                    <label htmlFor="name">
                        Volledige naam
                    </label>

                    <input
                        id="name"
                        name="name"
                        type="text"
                        placeholder="Voor- en achternaam"
                        value={formData.name}
                        onChange={handleChange}
                        autoComplete="name"
                        required
                    />

                </div>

                <div className="form-row">

                    <div className="form-field">

                        <label htmlFor="dateOfBirth">
                            Geboortedatum
                        </label>

                        <input
                            id="dateOfBirth"
                            name="dateOfBirth"
                            type="date"
                            value={formData.dateOfBirth}
                            onChange={handleChange}
                            max={maxDateOfBirth}
                            required
                        />

                    </div>

                    <div className="form-field">

                        <label htmlFor="location">
                            Locatie
                        </label>

                        <input
                            id="location"
                            name="location"
                            type="text"
                            placeholder="Bijv. Tilburg"
                            value={formData.location}
                            onChange={handleChange}
                            required
                        />

                    </div>

                </div>

                <div className="form-field">

                    <label htmlFor="register-email">
                        E-mailadres
                    </label>

                    <input
                        id="register-email"
                        name="email"
                        type="email"
                        placeholder="naam@voorbeeld.nl"
                        value={formData.email}
                        onChange={handleChange}
                        autoComplete="email"
                        required
                    />

                </div>

                <PasswordInput
                    id="register-password"
                    label="Wachtwoord"
                    value={formData.password}
                    onChange={(password) =>
                        setFormData((previous) => ({
                            ...previous,
                            password
                        }))
                    }
                    placeholder="Minimaal 8 tekens"
                    autoComplete="new-password"
                    minLength={8}
                />

                <PasswordInput
                    id="confirmPassword"
                    label="Herhaal wachtwoord"
                    value={confirmPassword}
                    onChange={setConfirmPassword}
                    placeholder="Vul je wachtwoord opnieuw in"
                    autoComplete="new-password"
                    minLength={8}
                />

                <FormAlert
                    message={error}
                    type="error"
                />

                <FormAlert
                    message={success}
                    type="success"
                />

                <button
                    className="auth-submit"
                    type="submit"
                    disabled={loading}
                >
                    {loading
                        ? "Account aanmaken..."
                        : "Account aanmaken →"}
                </button>

            </form>

            <p className="auth-switch">
                Al een account?{" "}
                <Link to="/login">
                    Inloggen
                </Link>
            </p>

        </AuthLayout>
    );
}

export default Register;
