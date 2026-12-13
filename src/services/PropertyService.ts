import api from "../axiosConfig";
import { csrfService } from "./CsrfService";

import type { PropertyRequestDTO } from "../contracts/Property/PropertyRequestDTO";
import type { PropertyResponseDTO } from "../contracts/Property/PropertyResponseDTO";
import type { PropertyImageResponseDTO } from "../contracts/Property/PropertyImageResponseDTO";

export class PropertyService {

    // Haalt alle woningen op.
    async getAllProperties(): Promise<PropertyResponseDTO[]> {

        const response = await api.get<PropertyResponseDTO[]>(
            "/api/properties"
        );

        return response.data;
    }

    // Haalt een specifieke woning op.
    async getProperty(
        propertyId: number
    ): Promise<PropertyResponseDTO> {

        const response = await api.get<PropertyResponseDTO>(
            `/api/properties/${propertyId}`
        );

        return response.data;
    }

    // Voegt een nieuwe woning toe.
    async createProperty(
        property: PropertyRequestDTO
    ): Promise<PropertyResponseDTO> {

        const csrfToken = await csrfService.getCsrfToken();

        const response = await api.post<PropertyResponseDTO>(
            "/api/properties",
            property,
            {
                headers: {
                    "X-XSRF-TOKEN": csrfToken
                }
            }
        );

        return response.data;
    }

    // Wijzigt een bestaande woning.
    async updateProperty(
        propertyId: number,
        property: PropertyRequestDTO
    ): Promise<PropertyResponseDTO> {

        const csrfToken = await csrfService.getCsrfToken();

        const response = await api.put<PropertyResponseDTO>(
            `/api/properties/${propertyId}`,
            property,
            {
                headers: {
                    "X-XSRF-TOKEN": csrfToken
                }
            }
        );

        return response.data;
    }

    // Verwijdert een bestaande woning.
    async deleteProperty(
        propertyId: number
    ): Promise<void> {

        const csrfToken = await csrfService.getCsrfToken();

        await api.delete(
            `/api/properties/${propertyId}`,
            {
                headers: {
                    "X-XSRF-TOKEN": csrfToken
                }
            }
        );
    }

    // Voegt een foto toe aan een woning.
    async addImage(
        propertyId: number,
        file: File
    ): Promise<PropertyImageResponseDTO> {

        const csrfToken = await csrfService.getCsrfToken();

        const formData = new FormData();

        formData.append("file", file);

        const response = await api.post<PropertyImageResponseDTO>(
            `/api/properties/${propertyId}/images`,
            formData,
            {
                headers: {
                    "Content-Type": undefined,
                    "X-XSRF-TOKEN": csrfToken
                }
            }
        );

        return response.data;
    }

    // Verwijdert een foto van een woning.
    async deleteImage(
        propertyId: number,
        imageId: number
    ): Promise<void> {

        const csrfToken = await csrfService.getCsrfToken();

        await api.delete(
            `/api/properties/${propertyId}/images/${imageId}`,
            {
                headers: {
                    "X-XSRF-TOKEN": csrfToken
                }
            }
        );
    }
}

export const propertyService = new PropertyService();