import type { PropertyRequestDTO } from "./PropertyRequestDTO";
import type { PropertyImageResponseDTO } from "./PropertyImageResponseDTO";

export interface PropertyResponseDTO extends PropertyRequestDTO {
    id: number;
    images: PropertyImageResponseDTO[];
}