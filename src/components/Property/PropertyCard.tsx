import { Link } from "react-router";

import type { PropertyResponseDTO } from "../../contracts/Property/PropertyResponseDTO";

interface PropertyCardProps {
    property: PropertyResponseDTO;
}

function PropertyCard({ property }: PropertyCardProps) {

    // Bepaalt de hoofdfoto van de woning.

    const sortedImages = [...property.images].sort(
        (first, second) =>
            first.displayOrder - second.displayOrder
    );

    const mainImage = sortedImages[0];


    // Formatteert de huurprijs.

    const formattedRent = new Intl.NumberFormat("nl-NL", {
        style: "currency",
        currency: "EUR"
    }).format(property.rent);


    return (

        <article className="property-card">

            {/* Hoofdfoto */}

            <div className="property-card-image">

                {mainImage ? (

                    <img
                        src={mainImage.imageUrl}
                        alt={property.title}
                        loading="lazy"
                    />

                ) : (

                    <div className="property-image-placeholder">
                        Geen foto beschikbaar
                    </div>

                )}

                {property.images.length > 0 && (

                    <span className="property-card-image-count">

                        {property.images.length}
                        {" "}
                        {property.images.length === 1
                            ? "foto"
                            : "foto's"}

                    </span>

                )}

            </div>


            {/* Woninginformatie */}

            <div className="property-card-content">

                <div className="property-card-price-row">

                    <p className="property-card-price">

                        {formattedRent}

                        <span> / maand</span>

                    </p>

                    <span className="property-card-energy-label">

                        Label {property.energyLabel}

                    </span>

                </div>


                {/* Titel en adres */}

                <h2 className="property-card-title">

                    {property.title}

                </h2>

                <p className="property-card-address">

                    {property.address},
                    {" "}
                    {property.location}

                </p>


                {/* Woningkenmerken */}

                <div className="property-card-features">

                    <div className="property-card-feature">

                        <span>Oppervlakte</span>

                        <strong>
                            {property.area} m²
                        </strong>

                    </div>

                    <div className="property-card-feature">

                        <span>Slaapkamers</span>

                        <strong>
                            {property.bedrooms}
                        </strong>

                    </div>

                    <div className="property-card-feature">

                        <span>Parkeergelegenheid</span>

                        <strong>
                            {property.parking ? "Ja" : "Nee"}
                        </strong>

                    </div>

                    <div className="property-card-feature">

                        <span>Balkon</span>

                        <strong>
                            {property.balcony ? "Ja" : "Nee"}
                        </strong>

                    </div>

                </div>


                {/* Navigatie naar woningdetails */}

                <Link
                    to={`/properties/${property.id}`}
                    className="property-card-link"
                >

                    Bekijk woning →

                </Link>

            </div>

        </article>
    );
}

export default PropertyCard;