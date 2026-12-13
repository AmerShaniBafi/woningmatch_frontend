import { useEffect, useState } from "react";
import { useNavigate } from "react-router";

import { propertyService } from "../../services/PropertyService";

import type { PropertyResponseDTO } from "../../contracts/Property/PropertyResponseDTO";

function ManageProperties() {

    const navigate = useNavigate();

    const [properties, setProperties] =
        useState<PropertyResponseDTO[]>([]);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");

    const [success, setSuccess] =
        useState("");

    const [search, setSearch] =
        useState("");

    const [deletingPropertyId, setDeletingPropertyId] =
        useState<number | null>(null);


    // Haalt alle woningen op bij het openen van de pagina.

    useEffect(() => {

        let active = true;

        async function loadProperties() {

            try {

                const response =
                    await propertyService.getAllProperties();

                if (active) {
                    setProperties(response);
                }

            } catch {

                if (active) {
                    setError(
                        "De woningen konden niet worden opgehaald."
                    );
                }

            } finally {

                if (active) {
                    setLoading(false);
                }
            }
        }

        void loadProperties();

        return () => {
            active = false;
        };

    }, []);


    // Filtert woningen op titel, adres en plaats.

    const searchTerm = search.trim().toLowerCase();

    const filteredProperties = properties.filter(property =>

        property.title.toLowerCase().includes(searchTerm) ||
        property.address.toLowerCase().includes(searchTerm) ||
        property.location.toLowerCase().includes(searchTerm)

    );


    // Formatteert de huurprijs.

    function formatRent(rent: number): string {

        return new Intl.NumberFormat("nl-NL", {
            style: "currency",
            currency: "EUR"
        }).format(rent);
    }


    // Haalt de hoofdfoto van een woning op.

    function getMainImage(
        property: PropertyResponseDTO
    ): string | undefined {

        const sortedImages = [...property.images].sort(
            (first, second) =>
                first.displayOrder - second.displayOrder
        );

        return sortedImages[0]?.imageUrl;
    }


    // Verwijdert een woning inclusief de bijbehorende foto's.

    async function handleDeleteProperty(
        property: PropertyResponseDTO
    ): Promise<void> {

        if (deletingPropertyId !== null) {
            return;
        }

        const confirmed = window.confirm(
            `Weet je zeker dat je "${property.title}" ` +
            "inclusief alle foto's wilt verwijderen? " +
            "Deze actie kan niet ongedaan worden gemaakt."
        );

        if (!confirmed) {
            return;
        }

        setDeletingPropertyId(property.id);
        setError("");
        setSuccess("");

        try {

            // Verwijder eerst alle bestaande foto's.

            for (const image of property.images) {

                await propertyService.deleteImage(
                    property.id,
                    image.id
                );

                // Werk de lokale gegevens bij na iedere
                // succesvolle verwijdering.

                setProperties(previous =>
                    previous.map(item => {

                        if (item.id !== property.id) {
                            return item;
                        }

                        return {
                            ...item,
                            images: item.images.filter(
                                currentImage =>
                                    currentImage.id !== image.id
                            )
                        };
                    })
                );
            }


            // Verwijder daarna de woning zelf.

            await propertyService.deleteProperty(
                property.id
            );


            // Verwijder de woning uit het lokale overzicht.

            setProperties(previous =>
                previous.filter(
                    item => item.id !== property.id
                )
            );

            setSuccess(
                "De woning is succesvol verwijderd."
            );

        } catch {

            setError(
                "De woning kon niet volledig worden verwijderd. " +
                "Mogelijk zijn sommige foto's al verwijderd. " +
                "Probeer het opnieuw."
            );

            // Haal de actuele gegevens opnieuw op.

            try {

                const response =
                    await propertyService.getAllProperties();

                setProperties(response);

            } catch {

                setError(
                    "De woning kon niet volledig worden verwijderd " +
                    "en het overzicht kon niet worden bijgewerkt. " +
                    "Vernieuw de pagina."
                );
            }

        } finally {

            setDeletingPropertyId(null);
        }
    }


    const busy = deletingPropertyId !== null;


    return (

        <main className="property-page">

            <div className="property-page-container">

                <button
                    type="button"
                    className="property-back-button"
                    disabled={busy}
                    onClick={() => navigate("/dashboard")}
                >
                    ← Terug naar dashboard
                </button>


                {/* Paginaheader */}

                <header className="property-management-header">

                    <div className="property-page-header">

                        <h1>Woningen beheren</h1>

                        <p>
                            Bekijk en beheer het woningaanbod.
                        </p>

                    </div>

                    <button
                        type="button"
                        className="property-primary-button"
                        disabled={busy}
                        onClick={() =>
                            navigate("/admin/properties/create")
                        }
                    >
                        + Woning toevoegen
                    </button>

                </header>


                {/* Foutmelding */}

                {error && (

                    <div
                        className="property-form-error"
                        role="alert"
                    >
                        {error}
                    </div>

                )}


                {/* Succesmelding */}

                {success && (

                    <div
                        className="property-form-success"
                        role="status"
                    >
                        {success}
                    </div>

                )}


                {/* Laadstatus */}

                {loading ? (

                    <div
                        className="property-loading"
                        role="status"
                    >
                        Woningen worden geladen...
                    </div>

                ) : (

                    <>

                        {/* Statistieken */}

                        <div className="property-stat-card">

                            <span>
                                Totaal aantal woningen
                            </span>

                            <strong>
                                {properties.length}
                            </strong>

                        </div>


                        {/* Zoekveld */}

                        <div className="property-search">

                            <input
                                type="search"
                                aria-label="Woningen zoeken"
                                placeholder="Zoeken op titel, adres of plaats..."
                                value={search}
                                onChange={event =>
                                    setSearch(event.target.value)
                                }
                            />

                        </div>


                        {/* Geen woningen beschikbaar */}

                        {properties.length === 0 && !error && (

                            <div className="property-empty-state">

                                <h2>Nog geen woningen</h2>

                                <p>
                                    Voeg je eerste woning toe
                                    om het woningaanbod op te bouwen.
                                </p>

                                <button
                                    type="button"
                                    className="property-primary-button"
                                    disabled={busy}
                                    onClick={() =>
                                        navigate(
                                            "/admin/properties/create"
                                        )
                                    }
                                >
                                    Woning toevoegen
                                </button>

                            </div>

                        )}


                        {/* Geen zoekresultaten */}

                        {properties.length > 0 &&
                            filteredProperties.length === 0 && (

                                <div className="property-empty-state">

                                    <h2>Geen woningen gevonden</h2>

                                    <p>
                                        Probeer een andere zoekterm.
                                    </p>

                                    <button
                                        type="button"
                                        className="property-secondary-button"
                                        onClick={() => setSearch("")}
                                    >
                                        Zoekopdracht wissen
                                    </button>

                                </div>

                            )}


                        {/* Woningenoverzicht */}

                        {filteredProperties.length > 0 && (

                            <div className="property-management-list">

                                {filteredProperties.map(property => {

                                    const mainImage =
                                        getMainImage(property);

                                    return (

                                        <article
                                            key={property.id}
                                            className="property-management-item"
                                        >

                                            {/* Hoofdfoto */}

                                            <div className="property-management-image">

                                                {mainImage ? (

                                                    <img
                                                        src={mainImage}
                                                        alt={property.title}
                                                        loading="lazy"
                                                    />

                                                ) : (

                                                    <div className="property-image-placeholder">
                                                        Geen foto
                                                    </div>

                                                )}

                                            </div>


                                            {/* Woninggegevens */}

                                            <div className="property-management-info">

                                                <h2>
                                                    {property.title}
                                                </h2>

                                                <p className="property-address">

                                                    {property.address},
                                                    {" "}
                                                    {property.location}

                                                </p>

                                                <p className="property-rent">

                                                    {formatRent(property.rent)}
                                                    {" / maand"}

                                                </p>

                                                <div className="property-management-features">

                                                    <span>
                                                        {property.area} m²
                                                    </span>

                                                    <span>
                                                        {property.bedrooms} slaapkamers
                                                    </span>

                                                    <span>
                                                        Energielabel {property.energyLabel}
                                                    </span>

                                                    <span>
                                                        {property.images.length} foto's
                                                    </span>

                                                </div>

                                            </div>


                                            {/* Beheeracties */}

                                            <div className="property-management-actions">

                                                <button
                                                    type="button"
                                                    className="property-secondary-button"
                                                    disabled={busy}
                                                    onClick={() =>
                                                        navigate(
                                                            `/properties/${property.id}`
                                                        )
                                                    }
                                                >
                                                    Bekijken
                                                </button>

                                                <button
                                                    type="button"
                                                    className="property-edit-button"
                                                    disabled={busy}
                                                    onClick={() =>
                                                        navigate(
                                                            `/admin/properties/${property.id}/edit`
                                                        )
                                                    }
                                                >
                                                    Wijzigen
                                                </button>

                                                <button
                                                    type="button"
                                                    className="property-delete-button"
                                                    disabled={busy}
                                                    onClick={() =>
                                                        handleDeleteProperty(
                                                            property
                                                        )
                                                    }
                                                >

                                                    {deletingPropertyId === property.id
                                                        ? "Verwijderen..."
                                                        : "Verwijderen"}

                                                </button>

                                            </div>

                                        </article>

                                    );
                                })}

                            </div>

                        )}

                    </>

                )}

            </div>

        </main>
    );
}

export default ManageProperties;