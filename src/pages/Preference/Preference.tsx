import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import { Link } from "react-router";
import { isAxiosError } from "axios";

import Brand from "../../components/Brand";
import FormAlert from "../../components/FormAlert";

import { preferenceService } from "../../services/PreferenceService";
import { getApiErrorMessage } from "../../utils/ApiError";

import type { PreferenceRequestDTO } from "../../contracts/Preference/PreferenceRequestDTO";
import type { PreferenceWeightsDTO } from "../../contracts/Preference/PreferenceWeightsDTO";

import "./Preference.css";

const initialPreferences: PreferenceRequestDTO = {
    maxRent: 0,
    preferredLocation: "",
    minBedrooms: 0,
    minArea: 0,
    energyLabel: "",
    parkingRequired: false,
    balconyRequired: false,

    weights: {
        maxRentWeight: 0,
        locationWeight: 0,
        bedroomsWeight: 0,
        areaWeight: 0,
        energyLabelWeight: 0,
        parkingWeight: 0,
        balconyWeight: 0
    }
};

const weightFields: {
    key: keyof PreferenceWeightsDTO;
    label: string;
}[] = [
    { key: "maxRentWeight", label: "Huurprijs" },
    { key: "locationWeight", label: "Locatie" },
    { key: "bedroomsWeight", label: "Slaapkamers" },
    { key: "areaWeight", label: "Oppervlakte" },
    { key: "energyLabelWeight", label: "Energielabel" },
    { key: "parkingWeight", label: "Parkeerplaats" },
    { key: "balconyWeight", label: "Balkon" }
];

function Preference() {

    const [preferences, setPreferences] =
        useState<PreferenceRequestDTO>(initialPreferences);

    const [hasPreferences, setHasPreferences] = useState(false);

    const [loading, setLoading] = useState(true);
    const [loadFailed, setLoadFailed] = useState(false);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Berekent het totale gewicht
    const totalWeight = Object.values(preferences.weights)
        .reduce((total, weight) => total + weight, 0);

    // Haalt bestaande voorkeuren op bij het openen van de pagina
    useEffect(() => {

        let active = true;

        const loadPreferences = async () => {

            try {

                const response =
                    await preferenceService.getPreferences();

                if (!active) {
                    return;
                }

                const { id, ...requestData } = response;

                setPreferences(requestData);
                setHasPreferences(id > 0);

            } catch (error: unknown) {

                if (!active) {
                    return;
                }

                if (
                    isAxiosError(error) &&
                    error.response?.status === 404
                ) {

                    // De gebruiker heeft nog geen voorkeuren
                    setHasPreferences(false);

                } else {

                    setError(getApiErrorMessage(error));
                    setLoadFailed(true);
                }

            } finally {

                if (active) {
                    setLoading(false);
                }
            }
        };

        void loadPreferences();

        return () => {
            active = false;
        };

    }, []);

    // Wijzigt een eigenschap van de woonvoorkeuren
    const handleChange = <
        K extends keyof PreferenceRequestDTO
    >(
        key: K,
        value: PreferenceRequestDTO[K]
    ) => {

        setPreferences(previous => ({
            ...previous,
            [key]: value
        }));

        setSuccess("");
    };

    // Wijzigt het gewicht van een criterium
    const handleWeightChange = (
        key: keyof PreferenceWeightsDTO,
        value: number
    ) => {

        setPreferences(previous => ({
            ...previous,

            weights: {
                ...previous.weights,
                [key]: value
            }
        }));

        setSuccess("");
    };

    // Slaat de voorkeuren op
    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {

        event.preventDefault();

        setError("");
        setSuccess("");

        if (saving || loading || loadFailed) {
            return;
        }

        if (totalWeight !== 100) {

            setError(
                "De gewichten moeten samen precies 100% zijn."
            );

            return;
        }

        if (
            preferences.maxRent <= 0 ||
            preferences.minArea <= 0 ||
            preferences.minBedrooms < 0 ||
            !preferences.preferredLocation.trim() ||
            !preferences.energyLabel.trim()
        ) {

            setError(
                "Controleer de ingevulde woonvoorkeuren."
            );

            return;
        }

        setSaving(true);

        try {

            let response;

            if (hasPreferences) {

                response =
                    await preferenceService.updatePreferences(
                        preferences
                    );

            } else {

                response =
                    await preferenceService.createPreferences(
                        preferences
                    );
            }

            const { id, ...requestData } = response;

            setPreferences(requestData);
            setHasPreferences(id > 0);

            setSuccess(
                "Je woonvoorkeuren zijn succesvol opgeslagen."
            );

        } catch (error: unknown) {

            if (
                isAxiosError(error) &&
                error.response?.status === 409
            ) {

                setError(
                    "Je hebt al woonvoorkeuren. " +
                    "Vernieuw de pagina om deze op te halen."
                );

            } else {

                setError(getApiErrorMessage(error));
            }

        } finally {

            setSaving(false);
        }
    };

    return (

        <main className="preference-page">

            <header className="preference-header">

                <Brand />

                <Link
                    to="/dashboard"
                    className="preference-back"
                >
                    Terug naar dashboard
                </Link>

            </header>

            <section className="preference-content">

                <div className="preference-intro">

                    <span className="preference-eyebrow">
                        JOUW IDEALE WONING
                    </span>

                    <h1>Mijn woonvoorkeuren</h1>

                    <p>
                        Geef aan welke woning bij jou past
                        en welke kenmerken je belangrijk vindt.
                    </p>

                </div>

                <FormAlert message={error} type="error" />

                <FormAlert message={success} type="success" />

                {loading ? (

                    <p role="status">
                        Woonvoorkeuren ophalen...
                    </p>

                ) : loadFailed ? (

                    <p>
                        Vernieuw de pagina om het opnieuw
                        te proberen.
                    </p>

                ) : (

                    <form
                        className="preference-form"
                        onSubmit={handleSubmit}
                    >

                        <fieldset
                            className="preference-card"
                            disabled={saving}
                        >

                            <legend>Woningkenmerken</legend>

                            <p className="preference-description">
                                Beschrijf jouw ideale woning.
                            </p>

                            <div className="preference-grid">

                                <div className="form-field">

                                    <label htmlFor="maxRent">
                                        Maximale huurprijs (€)
                                    </label>

                                    <input
                                        id="maxRent"
                                        type="number"
                                        min="0.01"
                                        max="99999999.99"
                                        step="0.01"
                                        value={preferences.maxRent || ""}
                                        onChange={event =>
                                            handleChange(
                                                "maxRent",
                                                Number(event.target.value)
                                            )
                                        }
                                        placeholder="Bijv. 1200"
                                        required
                                    />

                                </div>

                                <div className="form-field">

                                    <label htmlFor="preferredLocation">
                                        Gewenste locatie
                                    </label>

                                    <input
                                        id="preferredLocation"
                                        type="text"
                                        value={preferences.preferredLocation}
                                        onChange={event =>
                                            handleChange(
                                                "preferredLocation",
                                                event.target.value
                                            )
                                        }
                                        placeholder="Bijv. Tilburg"
                                        required
                                    />

                                </div>

                                <div className="form-field">

                                    <label htmlFor="minBedrooms">
                                        Minimaal aantal slaapkamers
                                    </label>

                                    <input
                                        id="minBedrooms"
                                        type="number"
                                        min="0"
                                        max="2147483647"
                                        step="1"
                                        value={preferences.minBedrooms}
                                        onChange={event =>
                                            handleChange(
                                                "minBedrooms",
                                                Number(event.target.value)
                                            )
                                        }
                                        required
                                    />

                                </div>

                                <div className="form-field">

                                    <label htmlFor="minArea">
                                        Minimale oppervlakte (m²)
                                    </label>

                                    <input
                                        id="minArea"
                                        type="number"
                                        min="1"
                                        max="2147483647"
                                        step="1"
                                        value={preferences.minArea || ""}
                                        onChange={event =>
                                            handleChange(
                                                "minArea",
                                                Number(event.target.value)
                                            )
                                        }
                                        placeholder="Bijv. 65"
                                        required
                                    />

                                </div>

                                <div className="form-field">

                                    <label htmlFor="energyLabel">
                                        Gewenst energielabel
                                    </label>

                                    <select
                                        id="energyLabel"
                                        value={preferences.energyLabel}
                                        onChange={event =>
                                            handleChange(
                                                "energyLabel",
                                                event.target.value
                                            )
                                        }
                                        required
                                    >

                                        <option value="">
                                            Selecteer een energielabel
                                        </option>

                                        <option value="A++++">A++++</option>
                                        <option value="A+++">A+++</option>
                                        <option value="A++">A++</option>
                                        <option value="A+">A+</option>
                                        <option value="A">A</option>
                                        <option value="B">B</option>
                                        <option value="C">C</option>
                                        <option value="D">D</option>
                                        <option value="E">E</option>
                                        <option value="F">F</option>
                                        <option value="G">G</option>

                                    </select>

                                </div>

                            </div>

                            <div className="preference-options">

                                <label className="preference-checkbox">

                                    <input
                                        type="checkbox"
                                        checked={preferences.parkingRequired}
                                        onChange={event =>
                                            handleChange(
                                                "parkingRequired",
                                                event.target.checked
                                            )
                                        }
                                    />

                                    Parkeerplaats vereist

                                </label>

                                <label className="preference-checkbox">

                                    <input
                                        type="checkbox"
                                        checked={preferences.balconyRequired}
                                        onChange={event =>
                                            handleChange(
                                                "balconyRequired",
                                                event.target.checked
                                            )
                                        }
                                    />

                                    Balkon vereist

                                </label>

                            </div>

                        </fieldset>

                        <fieldset
                            className="preference-card"
                            disabled={saving}
                        >

                            <legend>Wat vind je belangrijk?</legend>

                            <p className="preference-description">
                                Verdeel 100% over de woningkenmerken.
                                Hoe hoger het gewicht, hoe belangrijker
                                het kenmerk voor jou is.
                            </p>

                            <div className="weight-fields">

                                {weightFields.map(field => (

                                    <div
                                        className="weight-field"
                                        key={field.key}
                                    >

                                        <div className="weight-label">

                                            <label htmlFor={field.key}>
                                                {field.label}
                                            </label>

                                            <strong>
                                                {preferences.weights[field.key]}%
                                            </strong>

                                        </div>

                                        <input
                                            id={field.key}
                                            type="range"
                                            min="0"
                                            max="100"
                                            step="1"
                                            value={
                                                preferences.weights[field.key]
                                            }
                                            onChange={event =>
                                                handleWeightChange(
                                                    field.key,
                                                    Number(event.target.value)
                                                )
                                            }
                                        />

                                    </div>

                                ))}

                            </div>

                            <div className="weight-summary">

                                <div className="weight-label">

                                    <strong>Totaal gewicht</strong>

                                    <strong
                                        className={
                                            totalWeight === 100
                                                ? "weight-valid"
                                                : "weight-invalid"
                                        }
                                    >
                                        {totalWeight}% / 100%
                                    </strong>

                                </div>

                                <progress
                                    aria-label="Totaal gewicht"
                                    max={100}
                                    value={Math.min(totalWeight, 100)}
                                    className={
                                        totalWeight === 100
                                            ? "progress-valid"
                                            : "progress-invalid"
                                    }
                                />

                                <p aria-live="polite">

                                    {totalWeight === 100

                                        ? "De gewichten zijn correct verdeeld."

                                        : totalWeight < 100

                                            ? `Je hebt nog ${100 - totalWeight}% te verdelen.`

                                            : `Verlaag de gewichten met ${totalWeight - 100}%.`
                                    }

                                </p>

                            </div>

                        </fieldset>

                        <div className="preference-actions">

                            <Link
                                to="/dashboard"
                                className="preference-back"
                            >
                                Terug
                            </Link>

                            <button
                                type="submit"
                                className="preference-submit"
                                disabled={
                                    saving || totalWeight !== 100
                                }
                            >

                                {saving

                                    ? "Bezig met opslaan..."

                                    : hasPreferences

                                        ? "Wijzigingen opslaan"

                                        : "Voorkeuren opslaan"
                                }

                            </button>

                        </div>

                    </form>

                )}

            </section>

        </main>
    );
}

export default Preference;