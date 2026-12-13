import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";

import { propertyService } from "../../services/PropertyService";

import type { PropertyResponseDTO } from "../../contracts/Property/PropertyResponseDTO";

function PropertyDetails() {

    const { id } = useParams<{ id: string }>();

    const propertyId = Number(id);

    const [property, setProperty] =
        useState<PropertyResponseDTO | null>(null);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");

    const [selectedImageIndex, setSelectedImageIndex] =
        useState(0);

    const [reloadCount, setReloadCount] =
        useState(0);


    // Haalt de woninggegevens op vanuit de backend.

    useEffect(() => {

        let active = true;

        async function loadProperty() {

            setLoading(true);
            setError("");
            setProperty(null);
            setSelectedImageIndex(0);

            if (
                !Number.isSafeInteger(propertyId) ||
                propertyId <= 0
            ) {

                setError("Ongeldig woning-ID.");
                setLoading(false);

                return;
            }

            try {

                const response =
                    await propertyService.getProperty(
                        propertyId
                    );

                if (active) {
                    setProperty(response);
                }

            } catch {

                if (active) {

                    setError(
                        "De woning kon niet worden opgehaald."
                    );
                }

            } finally {

                if (active) {
                    setLoading(false);
                }
            }
        }

        void loadProperty();

        return () => {
            active = false;
        };

    }, [propertyId, reloadCount]);


    // Sorteert de foto's op displayOrder.

    const sortedImages = property
        ? [...property.images].sort(
            (first, second) =>
                first.displayOrder - second.displayOrder
        )
        : [];

    const selectedImage =
        sortedImages[selectedImageIndex];


    // Toont de vorige foto.

    function handlePreviousImage() {

        if (sortedImages.length <= 1) {
            return;
        }

        setSelectedImageIndex(previous =>
            previous === 0
                ? sortedImages.length - 1
                : previous - 1
        );
    }


    // Toont de volgende foto.

    function handleNextImage() {

        if (sortedImages.length <= 1) {
            return;
        }

        setSelectedImageIndex(previous =>
            previous === sortedImages.length - 1
                ? 0
                : previous + 1
        );
    }


    // Formatteert de huurprijs.

    function formatRent(rent: number): string {

        return new Intl.NumberFormat("nl-NL", {
            style: "currency",
            currency: "EUR"
        }).format(rent);
    }


    // Probeert de woning opnieuw op te halen.

    function handleRetry() {

        setReloadCount(previous => previous + 1);
    }


    return (

        <main className="property-page">

            <div className="property-page-container">

                <Link
                    to="/properties"
                    className="property-back-button"
                >
                    ← Terug naar woningaanbod
                </Link>


                {/* Laadstatus */}

                {loading ? (

                    <div
                        className="property-loading"
                        role="status"
                    >
                        Woninggegevens worden geladen...
                    </div>

                ) : error || !property ? (

                    /* Foutmelding */

                    <div className="property-empty-state">

                        <h2>Woning niet beschikbaar</h2>

                        <div
                            className="property-form-error"
                            role="alert"
                        >
                            {error || "De woning is niet gevonden."}
                        </div>

                        <button
                            type="button"
                            className="property-primary-button"
                            onClick={handleRetry}
                        >
                            Opnieuw proberen
                        </button>

                    </div>

                ) : (

                    <>

                        {/* Titel en adres */}

                        <header className="property-details-header">

                            <h1>
                                {property.title}
                            </h1>

                            <p className="property-address">

                                {property.address},
                                {" "}
                                {property.location}

                            </p>

                        </header>


                        {/* Fotogalerij */}

                        <section
                            className="property-gallery"
                            aria-label="Woningfoto's"
                        >

                            <div className="property-gallery-main">

                                {selectedImage ? (

                                    <img
                                        src={selectedImage.imageUrl}
                                        alt={
                                            `${property.title} - foto ` +
                                            `${selectedImageIndex + 1}`
                                        }
                                        className="property-gallery-image"
                                    />

                                ) : (

                                    <div className="property-image-placeholder">
                                        Geen foto's beschikbaar
                                    </div>

                                )}


                                {/* Navigatieknoppen */}

                                {sortedImages.length > 1 && (

                                    <>

                                        <button
                                            type="button"
                                            className="property-gallery-previous"
                                            aria-label="Vorige foto"
                                            onClick={handlePreviousImage}
                                        >
                                            ‹
                                        </button>

                                        <button
                                            type="button"
                                            className="property-gallery-next"
                                            aria-label="Volgende foto"
                                            onClick={handleNextImage}
                                        >
                                            ›
                                        </button>

                                    </>

                                )}


                                {/* Fototeller */}

                                {sortedImages.length > 0 && (

                                    <span
                                        className="property-gallery-counter"
                                        aria-live="polite"
                                    >

                                        {selectedImageIndex + 1}
                                        {" / "}
                                        {sortedImages.length}

                                    </span>

                                )}

                            </div>


                            {/* Kleine fotovoorbeelden */}

                            {sortedImages.length > 1 && (

                                <div className="property-gallery-thumbnails">

                                    {sortedImages.map((image, index) => (

                                        <button
                                            key={image.id}
                                            type="button"
                                            className={
                                                index === selectedImageIndex
                                                    ? "property-gallery-thumbnail active"
                                                    : "property-gallery-thumbnail"
                                            }
                                            aria-label={`Bekijk foto ${index + 1}`}
                                            aria-pressed={
                                                index === selectedImageIndex
                                            }
                                            onClick={() =>
                                                setSelectedImageIndex(index)
                                            }
                                        >

                                            <img
                                                src={image.imageUrl}
                                                alt={`Woningfoto ${index + 1}`}
                                                loading="lazy"
                                            />

                                        </button>

                                    ))}

                                </div>

                            )}

                        </section>


                        {/* Huurprijs */}

                        <section className="property-details-price-card">

                            <div>

                                <span className="property-details-price-label">
                                    Huurprijs
                                </span>

                                <p className="property-details-price">

                                    {formatRent(property.rent)}

                                    <span> / maand</span>

                                </p>

                            </div>

                            <span className="property-card-energy-label">

                                Label {property.energyLabel}

                            </span>

                        </section>


                        {/* Woningkenmerken */}

                        <section className="property-details-section">

                            <h2>Woningkenmerken</h2>

                            <div className="property-details-features">

                                <div className="property-details-feature">

                                    <span>Adres</span>

                                    <strong>
                                        {property.address}
                                    </strong>

                                </div>

                                <div className="property-details-feature">

                                    <span>Plaats</span>

                                    <strong>
                                        {property.location}
                                    </strong>

                                </div>

                                <div className="property-details-feature">

                                    <span>Oppervlakte</span>

                                    <strong>
                                        {property.area} m²
                                    </strong>

                                </div>

                                <div className="property-details-feature">

                                    <span>Aantal slaapkamers</span>

                                    <strong>
                                        {property.bedrooms}
                                    </strong>

                                </div>

                                <div className="property-details-feature">

                                    <span>Energielabel</span>

                                    <strong>
                                        {property.energyLabel}
                                    </strong>

                                </div>

                                <div className="property-details-feature">

                                    <span>Parkeergelegenheid</span>

                                    <strong>
                                        {property.parking ? "Ja" : "Nee"}
                                    </strong>

                                </div>

                                <div className="property-details-feature">

                                    <span>Balkon</span>

                                    <strong>
                                        {property.balcony ? "Ja" : "Nee"}
                                    </strong>

                                </div>

                            </div>

                        </section>


                        {/* Omschrijving */}

                        <section className="property-details-section">

                            <h2>Omschrijving</h2>

                            <p className="property-details-description">

                                {property.description}

                            </p>

                        </section>

                    </>

                )}

            </div>

        </main>
    );
}

export default PropertyDetails;