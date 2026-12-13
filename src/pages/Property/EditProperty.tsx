import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";

import PropertyForm from "../../components/Property/PropertyForm";
import PropertyImageUpload from "../../components/Property/PropertyImageUpload";

import { propertyService } from "../../services/PropertyService";

import type { PropertyRequestDTO } from "../../contracts/Property/PropertyRequestDTO";
import type { PropertyResponseDTO } from "../../contracts/Property/PropertyResponseDTO";

function EditProperty() {

    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();

    const propertyId = Number(id);

    const [property, setProperty] =
        useState<PropertyResponseDTO | null>(null);

    const [selectedFiles, setSelectedFiles] =
        useState<File[]>([]);

    const [loading, setLoading] =
        useState(true);

    const [submitting, setSubmitting] =
        useState(false);

    const [error, setError] =
        useState("");

    const [uploadProgress, setUploadProgress] =
        useState("");


    // Haalt de bestaande woninggegevens op.

    useEffect(() => {

        let active = true;

        setLoading(true);
        setProperty(null);
        setSelectedFiles([]);
        setError("");

        async function loadProperty() {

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

    }, [propertyId]);


    // Wijzigt de woning en uploadt nieuwe foto's.

    async function handleUpdate(
        request: PropertyRequestDTO
    ): Promise<void> {

        if (!property || submitting) {
            return;
        }

        setSubmitting(true);
        setError("");
        setUploadProgress("");

        let propertyUpdated = false;

        try {

            // Sla eerst de gewijzigde woninggegevens op.

            let updatedProperty =
                await propertyService.updateProperty(
                    property.id,
                    request
                );

            propertyUpdated = true;

            setProperty(updatedProperty);


            // Upload nieuwe foto's één voor één.

            const filesToUpload = [...selectedFiles];

            for (
                let index = 0;
                index < filesToUpload.length;
                index++
            ) {

                const file = filesToUpload[index];

                setUploadProgress(
                    `Foto ${index + 1} van ${filesToUpload.length} uploaden...`
                );

                const uploadedImage =
                    await propertyService.addImage(
                        updatedProperty.id,
                        file
                    );


                // Voeg de opgeslagen foto toe aan de woning.

                updatedProperty = {
                    ...updatedProperty,
                    images: [
                        ...updatedProperty.images,
                        uploadedImage
                    ]
                };

                setProperty(updatedProperty);


                // Verwijder succesvol geüploade bestanden
                // uit de lijst met geselecteerde bestanden.

                setSelectedFiles(previous =>
                    previous.slice(1)
                );
            }


            // Ga terug wanneer alles is opgeslagen.

            navigate("/admin/properties", {
                replace: true
            });

        } catch {

            if (propertyUpdated) {

                setError(
                    "De woninggegevens zijn opgeslagen, " +
                    "maar niet alle foto's konden worden geüpload. " +
                    "Probeer het opnieuw."
                );

            } else {

                setError(
                    "De woning kon niet worden gewijzigd. " +
                    "Probeer het opnieuw."
                );
            }

        } finally {

            setSubmitting(false);
            setUploadProgress("");
        }
    }


    // Verwijdert een bestaande foto.

    async function handleDeleteImage(
        imageId: number
    ): Promise<void> {

        if (!property || submitting) {
            return;
        }

        setSubmitting(true);
        setError("");

        try {

            await propertyService.deleteImage(
                property.id,
                imageId
            );


            // Verwijder de foto uit de lokale state.

            setProperty(previous => {

                if (!previous) {
                    return null;
                }

                return {
                    ...previous,
                    images: previous.images.filter(
                        image => image.id !== imageId
                    )
                };
            });

        } finally {

            setSubmitting(false);
        }
    }


    // Gaat terug naar het woningenbeheer.

    function handleCancel() {

        if (submitting) {
            return;
        }

        if (property) {

            const confirmed = window.confirm(
                "Niet-opgeslagen wijzigingen en foto's " +
                "gaan verloren. Eerder opgeslagen wijzigingen " +
                "en verwijderde foto's blijven verwerkt. " +
                "Wil je teruggaan?"
            );

            if (!confirmed) {
                return;
            }
        }

        navigate("/admin/properties");
    }


    return (

        <main className="property-page">

            <div className="property-page-container">

                <button
                    type="button"
                    className="property-back-button"
                    disabled={submitting}
                    onClick={handleCancel}
                >
                    ← Terug naar woningenbeheer
                </button>


                {/* Paginaheader */}

                <header className="property-page-header">

                    <h1>Woning wijzigen</h1>

                    <p>
                        Pas de woninggegevens en foto's aan.
                    </p>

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


                {/* Uploadvoortgang */}

                {uploadProgress && (

                    <div
                        className="property-upload-progress"
                        role="status"
                    >
                        {uploadProgress}
                    </div>

                )}


                {/* Laadstatus */}

                {loading ? (

                    <div
                        className="property-loading"
                        role="status"
                    >
                        Woninggegevens worden geladen...
                    </div>

                ) : property ? (

                    <div className="property-form-card">

                        <PropertyForm
                            key={property.id}
                            initialValues={property}
                            onSubmit={handleUpdate}
                            onCancel={handleCancel}
                            submitLabel="Wijzigingen opslaan"
                            submitting={submitting}
                        >

                            <PropertyImageUpload
                                existingImages={property.images}
                                selectedFiles={selectedFiles}
                                onFilesChange={setSelectedFiles}
                                onDeleteImage={handleDeleteImage}
                                disabled={submitting}
                            />

                        </PropertyForm>

                    </div>

                ) : (

                    <div className="property-empty-state">

                        <h2>Woning niet beschikbaar</h2>

                        <p>
                            De woning bestaat mogelijk niet meer
                            of kon niet worden opgehaald.
                        </p>

                        <button
                            type="button"
                            className="property-secondary-button"
                            onClick={() =>
                                navigate("/admin/properties")
                            }
                        >
                            Naar woningenbeheer
                        </button>

                    </div>

                )}

            </div>

        </main>
    );
}

export default EditProperty;