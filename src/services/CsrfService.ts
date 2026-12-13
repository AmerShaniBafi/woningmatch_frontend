
import api from "../axiosConfig";

export class CsrfService {

    async getCsrfToken(): Promise<string> {
        const response = await api.get<string>(
            "/api/auth/csrf"
        );

        return response.data;
    }
}

export const csrfService = new CsrfService();
