import { useState } from "react";
import { useNavigate } from "react-router";

import PropertyForm from "../../components/Property/PropertyForm";
import PropertyImageUpload from "../../components/Property/PropertyImageUpload";

import { propertyService } from "../../services/PropertyService";

import type { PropertyRequestDTO } from "../../contracts/Property/PropertyRequestDTO";
import type { PropertyResponseDTO } from "../../contracts/Property/PropertyResponseDTO";

function CreateProperty() {

    const navigate = useNavigate();

    const [selectedFiles, setSelectedFiles] =
        useState<File[]>([]);

    const [createdProperty, setCreatedProperty] =
        useState<PropertyResponseDTO | null>(null);

    const [submitting, setSubmitting] =
        useState(false);

    const [error, setError] =
        useState("");

    const [uploadProgress, setUploadProgress] =
        useState("");


    // Maakt een woning aan en uploadt de geselecteerde foto's.

    async function handleCreate(
        request: PropertyRequestDTO
    ): Promise<void> {

        if (submitting) {
            return;
        }

        setSubmitting(true);
        setError("");
        setUploadProgress("");

        let property = createdProperty;

        try {

            // Maak de woning alleen aan als deze nog niet bestaat.

            if (!property) {

                property = await propertyService.createProperty(
                    request
                );

                setCreatedProperty(property);

            } else {

                // Bij een nieuwe poging worden eventuele
                // gewijzigde woninggegevens opgeslagen.

                property = await propertyService.updateProperty(
                    property.id,
                    request
                );

                setCreatedProperty(property);
            }


            // Upload de geselecteerde foto's één voor één.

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
                        property.id,
                        file
                    );

                // Voeg de opgeslagen foto toe aan de woning.

                property = {
                    ...property,
                    images: [
                        ...property.images,
                        uploadedImage
                    ]
                };

                setCreatedProperty(property);

                // Verwijder alleen succesvol geüploade
                // bestanden uit de geselecteerde bestanden.

                setSelectedFiles(previous =>
                    previous.slice(1)
                );
            }


            // Alle gegevens en foto's zijn opgeslagen.

            navigate("/admin/properties", {
                replace: true
            });

        } catch {

            if (property) {

                setError(
                    "De woning is opgeslagen, maar niet alle wijzigingen " +
                    "of foto's konden worden opgeslagen. Probeer het opnieuw."
                );

            } else {

                setError(
                    "De woning kon niet worden toegevoegd. " +
                    "Probeer het opnieuw."
                );
            }

        } finally {

            setSubmitting(false);
            setUploadProgress("");
        }
    }


    // Verwijdert een foto die al succesvol is geüpload.

    async function handleDeleteImage(
        imageId: number
    ): Promise<void> {

        if (!createdProperty || submitting) {
            return;
        }

        setSubmitting(true);

        try {

            await propertyService.deleteImage(
                createdProperty.id,
                imageId
            );

            setCreatedProperty(previous => {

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

        if (createdProperty) {

            const confirmed = window.confirm(
                "De woning is al opgeslagen. " +
                "Niet-opgeslagen wijzigingen en foto's gaan verloren. " +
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

                <header className="property-page-header">

                    <h1>Nieuwe woning toevoegen</h1>

                    <p>
                        Vul de woninggegevens in en voeg
                        foto's van de woning toe.
                    </p>

                </header>


                {error && (

                    <div
                        className="property-form-error"
                        role="alert"
                    >
                        {error}
                    </div>

                )}


                {createdProperty && (

                    <div
                        className="property-form-success"
                        role="status"
                    >
                        De woning is aangemaakt.
                        Je kunt de resterende foto's
                        en wijzigingen nog opslaan.
                    </div>

                )}


                {uploadProgress && (

                    <div
                        className="property-upload-progress"
                        role="status"
                    >
                        {uploadProgress}
                    </div>

                )}


                <div className="property-form-card">

                    <PropertyForm
                        onSubmit={handleCreate}
                        onCancel={handleCancel}
                        submitLabel={
                            createdProperty
                                ? "Opslaan en afronden"
                                : "Woning toevoegen"
                        }
                        submitting={submitting}
                    >

                        <PropertyImageUpload
                            existingImages={
                                createdProperty?.images ?? []
                            }
                            selectedFiles={selectedFiles}
                            onFilesChange={setSelectedFiles}
                            onDeleteImage={handleDeleteImage}
                            disabled={submitting}
                        />

                    </PropertyForm>

                </div>

            </div>

        </main>
    );
}

export default CreateProperty;