import { useState } from "react";
import type { FormEvent, ReactNode } from "react";

import type { PropertyRequestDTO } from "../../contracts/Property/PropertyRequestDTO";

interface PropertyFormProps {
    initialValues?: PropertyRequestDTO;
    onSubmit: (property: PropertyRequestDTO) => Promise<void>;
    onCancel: () => void;
    submitLabel: string;
    submitting: boolean;
    children?: ReactNode;
}

const emptyProperty: PropertyRequestDTO = {
    title: "",
    description: "",
    address: "",
    rent: 0,
    location: "",
    bedrooms: 0,
    area: 0,
    energyLabel: "",
    parking: false,
    balcony: false
};

const energyLabels = [
    "A++++",
    "A+++",
    "A++",
    "A+",
    "A",
    "B",
    "C",
    "D",
    "E",
    "F",
    "G"
];

function PropertyForm({
                          initialValues = emptyProperty,
                          onSubmit,
                          onCancel,
                          submitLabel,
                          submitting,
                          children
                      }: PropertyFormProps) {

    const [property, setProperty] =
        useState<PropertyRequestDTO>(initialValues);

    const [validationError, setValidationError] =
        useState("");


    // Past een specifiek veld van de woning aan.

    function updateField<K extends keyof PropertyRequestDTO>(
        field: K,
        value: PropertyRequestDTO[K]
    ) {

        setProperty(previous => ({
            ...previous,
            [field]: value
        }));

        setValidationError("");
    }


    // Valideert de ingevulde woninggegevens.

    function validateProperty(): string {

        if (!property.title.trim()) {
            return "Titel is verplicht.";
        }

        if (!property.description.trim()) {
            return "Omschrijving is verplicht.";
        }

        if (!property.address.trim()) {
            return "Adres is verplicht.";
        }

        if (!property.location.trim()) {
            return "Plaats is verplicht.";
        }

        if (
            !Number.isFinite(property.rent) ||
            property.rent < 0.01 ||
            property.rent > 99999999.99
        ) {
            return "Voer een geldige huurprijs in.";
        }

        if (
            !Number.isInteger(property.bedrooms) ||
            property.bedrooms < 0 ||
            property.bedrooms > 2147483647
        ) {
            return "Voer een geldig aantal slaapkamers in.";
        }

        if (
            !Number.isInteger(property.area) ||
            property.area <= 0 ||
            property.area > 2147483647
        ) {
            return "Voer een geldige oppervlakte in.";
        }

        if (!energyLabels.includes(property.energyLabel)) {
            return "Selecteer een geldig energielabel.";
        }

        return "";
    }


    // Verwerkt het versturen van het formulier.

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>
    ) {

        event.preventDefault();

        if (submitting) {
            return;
        }

        const error = validateProperty();

        if (error) {
            setValidationError(error);
            return;
        }

        setValidationError("");

        const request: PropertyRequestDTO = {
            ...property,
            title: property.title.trim(),
            description: property.description.trim(),
            address: property.address.trim(),
            location: property.location.trim()
        };

        await onSubmit(request);
    }


    return (

        <form
            className="property-form"
            onSubmit={handleSubmit}
        >

            {validationError && (

                <div
                    className="property-form-error"
                    role="alert"
                >
                    {validationError}
                </div>

            )}

            <fieldset
                className="property-form-fields"
                disabled={submitting}
            >

                {/* Algemene informatie */}

                <section className="property-form-section">

                    <h2>Algemene informatie</h2>

                    <div className="form-field">

                        <label htmlFor="title">
                            Titel
                        </label>

                        <input
                            id="title"
                            type="text"
                            placeholder="Ruime woning in Tilburg"
                            value={property.title}
                            maxLength={255}
                            required
                            onChange={event =>
                                updateField(
                                    "title",
                                    event.target.value
                                )
                            }
                        />

                    </div>

                    <div className="form-field">

                        <label htmlFor="description">
                            Omschrijving
                        </label>

                        <textarea
                            id="description"
                            rows={5}
                            placeholder="Beschrijf de woning..."
                            value={property.description}
                            required
                            onChange={event =>
                                updateField(
                                    "description",
                                    event.target.value
                                )
                            }
                        />

                    </div>

                    <div className="property-form-grid">

                        <div className="form-field">

                            <label htmlFor="address">
                                Adres
                            </label>

                            <input
                                id="address"
                                type="text"
                                placeholder="Stationsstraat 10"
                                value={property.address}
                                maxLength={255}
                                required
                                onChange={event =>
                                    updateField(
                                        "address",
                                        event.target.value
                                    )
                                }
                            />

                        </div>

                        <div className="form-field">

                            <label htmlFor="location">
                                Plaats
                            </label>

                            <input
                                id="location"
                                type="text"
                                placeholder="Tilburg"
                                value={property.location}
                                maxLength={255}
                                required
                                onChange={event =>
                                    updateField(
                                        "location",
                                        event.target.value
                                    )
                                }
                            />

                        </div>

                    </div>

                </section>


                {/* Woningkenmerken */}

                <section className="property-form-section">

                    <h2>Woningkenmerken</h2>

                    <div className="property-form-grid">

                        <div className="form-field">

                            <label htmlFor="rent">
                                Huurprijs per maand (€)
                            </label>

                            <input
                                id="rent"
                                type="number"
                                min={0.01}
                                max={99999999.99}
                                step={0.01}
                                placeholder="1250"
                                value={property.rent || ""}
                                required
                                onChange={event =>
                                    updateField(
                                        "rent",
                                        Number(event.target.value)
                                    )
                                }
                            />

                        </div>

                        <div className="form-field">

                            <label htmlFor="area">
                                Oppervlakte (m²)
                            </label>

                            <input
                                id="area"
                                type="number"
                                min={1}
                                max={2147483647}
                                step={1}
                                placeholder="95"
                                value={property.area || ""}
                                required
                                onChange={event =>
                                    updateField(
                                        "area",
                                        Number(event.target.value)
                                    )
                                }
                            />

                        </div>

                        <div className="form-field">

                            <label htmlFor="bedrooms">
                                Aantal slaapkamers
                            </label>

                            <input
                                id="bedrooms"
                                type="number"
                                min={0}
                                max={2147483647}
                                step={1}
                                value={property.bedrooms}
                                required
                                onChange={event =>
                                    updateField(
                                        "bedrooms",
                                        Number(event.target.value)
                                    )
                                }
                            />

                        </div>

                        <div className="form-field">

                            <label htmlFor="energyLabel">
                                Energielabel
                            </label>

                            <select
                                id="energyLabel"
                                value={property.energyLabel}
                                required
                                onChange={event =>
                                    updateField(
                                        "energyLabel",
                                        event.target.value
                                    )
                                }
                            >

                                <option value="">
                                    Selecteer energielabel
                                </option>

                                {energyLabels.map(label => (

                                    <option
                                        key={label}
                                        value={label}
                                    >
                                        {label}
                                    </option>

                                ))}

                            </select>

                        </div>

                    </div>

                    <div className="property-checkboxes">

                        <label className="property-checkbox">

                            <input
                                type="checkbox"
                                checked={property.parking}
                                onChange={event =>
                                    updateField(
                                        "parking",
                                        event.target.checked
                                    )
                                }
                            />

                            Parkeergelegenheid

                        </label>

                        <label className="property-checkbox">

                            <input
                                type="checkbox"
                                checked={property.balcony}
                                onChange={event =>
                                    updateField(
                                        "balcony",
                                        event.target.checked
                                    )
                                }
                            />

                            Balkon aanwezig

                        </label>

                    </div>

                </section>

            </fieldset>


            {/* Extra componenten, zoals PropertyImageUpload */}

            {children}


            {/* Formulieracties */}

            <div className="property-form-actions">

                <button
                    type="button"
                    className="property-secondary-button"
                    disabled={submitting}
                    onClick={onCancel}
                >
                    Annuleren
                </button>

                <button
                    type="submit"
                    className="property-primary-button"
                    disabled={submitting}
                >
                    {submitting
                        ? "Bezig met opslaan..."
                        : submitLabel}
                </button>

            </div>

        </form>
    );
}

export default PropertyForm;