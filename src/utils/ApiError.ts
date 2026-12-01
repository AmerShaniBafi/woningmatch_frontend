
import { isAxiosError } from "axios";

export function getApiErrorMessage(error: unknown): string {

    if (!isAxiosError(error)) {
        return "Er is een onverwachte fout opgetreden.";
    }

    if (!error.response) {
        return "Kan geen verbinding maken met de server.";
    }

    switch (error.response.status) {

        case 400:
            return "Controleer de ingevulde gegevens.";

        case 401:
            return "Je bent niet ingelogd of je gegevens zijn onjuist.";

        case 403:
            return "Je hebt geen toegang tot deze actie.";

        case 409:
            return "Deze gegevens zijn al in gebruik.";

        case 429:
            return "Te veel verzoeken. Probeer het later opnieuw.";

        case 500:
            return "Er is een serverfout opgetreden.";

        default:
            return "Er is iets misgegaan. Probeer het opnieuw.";
    }
}
