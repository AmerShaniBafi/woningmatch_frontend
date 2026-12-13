import { useEffect, useState } from "react";
import type { ChangeEvent } from "react";

import type { PropertyImageResponseDTO } from "../../contracts/Property/PropertyImageResponseDTO";

interface PropertyImageUploadProps {
    existingImages?: PropertyImageResponseDTO[];
    selectedFiles: File[];
    onFilesChange: (files: File[]) => void;
    onDeleteImage?: (imageId: number) => Promise<void>;
    disabled?: boolean;
}

const MAX_IMAGES = 10;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_FILE_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp"
];

interface ImagePreview {
    file: File;
    url: string;
}

function PropertyImageUpload({
                                 existingImages = [],
                                 selectedFiles,
                                 onFilesChange,
                                 onDeleteImage,
                                 disabled = false
                             }: PropertyImageUploadProps) {

    const [previews, setPreviews] =
        useState<ImagePreview[]>([]);

    const [error, setError] = useState("");

    const [deletingImageId, setDeletingImageId] =
        useState<number | null>(null);

    const totalImages =
        existingImages.length + selectedFiles.length;

    const busy = disabled || deletingImageId !== null;

    const sortedImages = [...existingImages].sort(
        (first, second) =>
            first.displayOrder - second.displayOrder
    );


    // Maakt tijdelijke URLs voor geselecteerde foto's.

    useEffect(() => {

        const newPreviews = selectedFiles.map(file => ({
            file,
            url: URL.createObjectURL(file)
        }));

        setPreviews(newPreviews);

        return () => {

            newPreviews.forEach(preview => {
                URL.revokeObjectURL(preview.url);
            });

        };

    }, [selectedFiles]);


    // Valideert een geselecteerd bestand.

    function validateFile(file: File): string {

        if (file.size === 0) {
            return `${file.name} is een leeg bestand.`;
        }

        if (file.size > MAX_FILE_SIZE) {
            return `${file.name} is groter dan 5 MB.`;
        }

        if (!ALLOWED_FILE_TYPES.includes(file.type)) {
            return `${file.name} heeft een ongeldig bestandstype.`;
        }

        return "";
    }


    // Verwerkt nieuw geselecteerde foto's.

    function handleFileSelection(
        event: ChangeEvent<HTMLInputElement>
    ) {

        const files = Array.from(
            event.target.files ?? []
        );

        event.target.value = "";

        setError("");

        if (busy || files.length === 0) {
            return;
        }

        if (totalImages + files.length > MAX_IMAGES) {

            setError(
                "Een woning mag maximaal 10 foto's hebben."
            );

            return;
        }

        for (const file of files) {

            const validationError = validateFile(file);

            if (validationError) {
                setError(validationError);
                return;
            }
        }

        onFilesChange([
            ...selectedFiles,
            ...files
        ]);
    }


    // Verwijdert een nog niet geüploade foto.

    function handleRemoveSelectedFile(index: number) {

        if (busy) {
            return;
        }

        const updatedFiles = selectedFiles.filter(
            (_, fileIndex) => fileIndex !== index
        );

        onFilesChange(updatedFiles);

        setError("");
    }


    // Verwijdert een bestaande foto via de pagina.

    async function handleDeleteExistingImage(
        imageId: number
    ) {

        if (!onDeleteImage || busy) {
            return;
        }

        const confirmed = window.confirm(
            "Weet je zeker dat je deze foto wilt verwijderen?"
        );

        if (!confirmed) {
            return;
        }

        setError("");
        setDeletingImageId(imageId);

        try {

            await onDeleteImage(imageId);

        } catch {

            setError(
                "De foto kon niet worden verwijderd. Probeer het opnieuw."
            );

        } finally {

            setDeletingImageId(null);
        }
    }


    return (

        <section className="property-image-section">

            <div className="property-image-header">

                <h2>Woningfoto's</h2>

                <span className="property-image-counter">
                    {totalImages} / {MAX_IMAGES} foto's
                </span>

            </div>

            <p className="property-image-description">

                Voeg foto's toe om woningzoekenden
                een goed beeld van de woning te geven.

            </p>

            {error && (

                <div
                    className="property-form-error"
                    role="alert"
                >
                    {error}
                </div>

            )}

            <div className="property-image-grid">

                {/* Bestaande foto's */}

                {sortedImages.map((image, index) => (

                    <div
                        key={image.id}
                        className="property-image-card"
                    >

                        <img
                            src={image.imageUrl}
                            alt={`Woningfoto ${index + 1}`}
                            className="property-image-preview"
                        />

                        <div className="property-image-actions">

                            <span
                                className={
                                    index === 0
                                        ? "property-main-image"
                                        : "property-image-label"
                                }
                            >

                                {index === 0
                                    ? "Hoofdfoto"
                                    : `Foto ${index + 1}`}

                            </span>

                            {onDeleteImage && (

                                <button
                                    type="button"
                                    className="property-image-delete"
                                    disabled={busy}
                                    onClick={() =>
                                        handleDeleteExistingImage(
                                            image.id
                                        )
                                    }
                                >

                                    {deletingImageId === image.id
                                        ? "Verwijderen..."
                                        : "Verwijderen"}

                                </button>

                            )}

                        </div>

                    </div>

                ))}


                {/* Nieuw geselecteerde foto's */}

                {previews.map((preview, index) => {

                    const imageIndex =
                        existingImages.length + index;

                    return (

                        <div
                            key={preview.url}
                            className="property-image-card"
                        >

                            <img
                                src={preview.url}
                                alt={preview.file.name}
                                className="property-image-preview"
                            />

                            <div className="property-image-actions">

                                <span
                                    className={
                                        imageIndex === 0
                                            ? "property-main-image"
                                            : "property-image-label"
                                    }
                                >

                                    {imageIndex === 0
                                        ? "Hoofdfoto"
                                        : `Foto ${imageIndex + 1}`}

                                </span>

                                <button
                                    type="button"
                                    className="property-image-delete"
                                    disabled={busy}
                                    onClick={() =>
                                        handleRemoveSelectedFile(index)
                                    }
                                >
                                    Verwijderen
                                </button>

                            </div>

                            <span className="property-image-pending">
                                Nog niet opgeslagen
                            </span>

                        </div>

                    );
                })}

            </div>


            {/* Foto's selecteren */}

            {totalImages < MAX_IMAGES && (

                <label className="property-upload-area">

                    <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        disabled={busy}
                        onChange={handleFileSelection}
                    />

                    <span className="property-upload-title">
                        + Foto's selecteren
                    </span>

                    <span className="property-upload-description">
                        JPEG, PNG of WebP
                    </span>

                    <span className="property-upload-description">
                        Maximaal 5 MB per foto
                    </span>

                </label>

            )}

            {totalImages === MAX_IMAGES && (

                <p className="property-image-description">

                    Het maximale aantal foto's is bereikt.

                </p>

            )}

            <p className="property-image-description">

                De eerste foto wordt gebruikt als hoofdfoto
                van de woning.

            </p>

        </section>

    );
}

export default PropertyImageUpload;