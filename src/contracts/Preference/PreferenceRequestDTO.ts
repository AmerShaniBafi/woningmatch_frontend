import type { PreferenceWeightsDTO } from "./PreferenceWeightsDTO";

export type PreferenceRequestDTO = {
    maxRent: number;
    preferredLocation: string;
    minBedrooms: number;
    minArea: number;
    energyLabel: string;
    parkingRequired: boolean;
    balconyRequired: boolean;
    weights: PreferenceWeightsDTO;
};