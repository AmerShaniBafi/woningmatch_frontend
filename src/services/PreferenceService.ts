import api from "../axiosConfig";
import { csrfService } from "./CsrfService";

import type { PreferenceRequestDTO } from "../contracts/Preference/PreferenceRequestDTO";
import type { PreferenceResponseDTO } from "../contracts/Preference/PreferenceResponseDTO";

export class PreferenceService {

    // Bestaande woonvoorkeuren ophalen
    async getPreferences(): Promise<PreferenceResponseDTO> {

        const response = await api.get<PreferenceResponseDTO>(
            "/api/preferences"
        );

        return response.data;
    }

    // Nieuwe woonvoorkeuren aanmaken
    async createPreferences(
        preferences: PreferenceRequestDTO
    ): Promise<PreferenceResponseDTO> {

        const csrfToken = await csrfService.getCsrfToken();

        const response = await api.post<PreferenceResponseDTO>(
            "/api/preferences",
            preferences,
            {
                headers: {
                    "X-XSRF-TOKEN": csrfToken
                }
            }
        );

        return response.data;
    }

    // Bestaande woonvoorkeuren wijzigen
    async updatePreferences(
        preferences: PreferenceRequestDTO
    ): Promise<PreferenceResponseDTO> {

        const csrfToken = await csrfService.getCsrfToken();

        const response = await api.put<PreferenceResponseDTO>(
            "/api/preferences",
            preferences,
            {
                headers: {
                    "X-XSRF-TOKEN": csrfToken
                }
            }
        );

        return response.data;
    }
}

export const preferenceService = new PreferenceService();