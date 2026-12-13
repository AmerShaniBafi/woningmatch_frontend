import { useEffect, useState } from "react";
import { Link } from "react-router";

import PropertyCard from "../../components/Property/PropertyCard";

import { propertyService } from "../../services/PropertyService";

import type { PropertyResponseDTO } from "../../contracts/Property/PropertyResponseDTO";

type SortOption =
    | "default"
    | "rent-asc"
    | "rent-desc"
    | "area-asc"
    | "area-desc";

function Properties() {

    const [properties, setProperties] =
        useState<PropertyResponseDTO[]>([]);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");

    const [search, setSearch] =
        useState("");

    const [sortBy, setSortBy] =
        useState<SortOption>("default");

    const [reloadCount, setReloadCount] =
        useState(0);


    // Haalt alle beschikbare woningen op.

    useEffect(() => {

        let active = true;

        async function loadProperties() {

            setLoading(true);
            setError("");

            try {

                const response =
                    await propertyService.getAllProperties();

                if (active) {
                    setProperties(response);
                }

            } catch {

                if (active) {

                    setError(
                        "De woningen konden niet worden opgehaald. " +
                        "Probeer het opnieuw."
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

    }, [reloadCount]);


    // Filtert woningen op basis van de zoekopdracht.

    const searchTerm = search.trim().toLowerCase();

    const filteredProperties = properties.filter(property =>

        property.title.toLowerCase().includes(searchTerm) ||
        property.address.toLowerCase().includes(searchTerm) ||
        property.location.toLowerCase().includes(searchTerm)

    );


    // Sorteert de gefilterde woningen.

    const sortedProperties = [...filteredProperties].sort(
        (first, second) => {

            switch (sortBy) {

                case "rent-asc":
                    return first.rent - second.rent;

                case "rent-desc":
                    return second.rent - first.rent;

                case "area-asc":
                    return first.area - second.area;

                case "area-desc":
                    return second.area - first.area;

                default:
                    return 0;
            }
        }
    );


    // Haalt de woningen opnieuw op.

    function handleRetry() {

        setReloadCount(previous => previous + 1);
    }


    // Herstelt de standaard zoek- en sorteerinstellingen.

    function handleReset() {

        setSearch("");
        setSortBy("default");
    }


    return (

        <main className="property-page">

            <div className="property-page-container">

                <Link
                    to="/dashboard"
                    className="property-back-button"
                >
                    ← Terug naar dashboard
                </Link>


                {/* Paginaheader */}

                <header className="property-page-header">

                    <h1>Beschikbare woningen</h1>

                    <p>
                        Ontdek het woningaanbod van WoningMatch.
                    </p>

                </header>


                {/* Laadstatus */}

                {loading ? (

                    <div
                        className="property-loading"
                        role="status"
                    >
                        Woningen worden geladen...
                    </div>

                ) : error ? (

                    /* Foutmelding */

                    <div className="property-empty-state">

                        <div
                            className="property-form-error"
                            role="alert"
                        >
                            {error}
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

                        {/* Zoeken en sorteren */}

                        <div className="property-filter-bar">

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

                            <div className="property-sort">

                                <label htmlFor="property-sort">
                                    Sorteren op
                                </label>

                                <select
                                    id="property-sort"
                                    value={sortBy}
                                    onChange={event =>
                                        setSortBy(
                                            event.target.value as SortOption
                                        )
                                    }
                                >

                                    <option value="default">
                                        Standaard
                                    </option>

                                    <option value="rent-asc">
                                        Laagste huurprijs
                                    </option>

                                    <option value="rent-desc">
                                        Hoogste huurprijs
                                    </option>

                                    <option value="area-asc">
                                        Kleinste oppervlakte
                                    </option>

                                    <option value="area-desc">
                                        Grootste oppervlakte
                                    </option>

                                </select>

                            </div>

                        </div>


                        {/* Aantal zoekresultaten */}

                        <div className="property-results-header">

                            <p
                                className="property-results-count"
                                aria-live="polite"
                            >

                                {sortedProperties.length}
                                {" "}
                                {sortedProperties.length === 1
                                    ? "woning gevonden"
                                    : "woningen gevonden"}

                            </p>

                            {(search || sortBy !== "default") && (

                                <button
                                    type="button"
                                    className="property-reset-button"
                                    onClick={handleReset}
                                >
                                    Filters wissen
                                </button>

                            )}

                        </div>


                        {/* Geen woningen beschikbaar */}

                        {properties.length === 0 ? (

                            <div className="property-empty-state">

                                <h2>Geen woningen beschikbaar</h2>

                                <p>
                                    Er zijn momenteel nog geen
                                    woningen beschikbaar.
                                </p>

                            </div>

                        ) : sortedProperties.length === 0 ? (

                            /* Geen zoekresultaten */

                            <div className="property-empty-state">

                                <h2>Geen woningen gevonden</h2>

                                <p>
                                    Probeer een andere zoekterm.
                                </p>

                                <button
                                    type="button"
                                    className="property-secondary-button"
                                    onClick={handleReset}
                                >
                                    Filters wissen
                                </button>

                            </div>

                        ) : (

                            /* Woningenoverzicht */

                            <div className="property-grid">

                                {sortedProperties.map(property => (

                                    <PropertyCard
                                        key={property.id}
                                        property={property}
                                    />

                                ))}

                            </div>

                        )}

                    </>

                )}

            </div>

        </main>
    );
}

export default Properties;