import type { PreferenceRequestDTO } from "./PreferenceRequestDTO";

export type PreferenceResponseDTO = PreferenceRequestDTO & {
    id: number;
};