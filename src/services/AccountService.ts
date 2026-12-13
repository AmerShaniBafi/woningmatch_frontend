
import api from "../axiosConfig";
import { csrfService } from "./CsrfService";

import type { RegisterDTO } from "../contracts/Account/RegisterDTO";
import type { LoginDTO } from "../contracts/Account/LoginDTO";
import type { UserResponseDTO } from "../contracts/Account/UserResponseDTO";

export class AccountService {

    // Haalt de ingelogde gebruiker op.
    async getCurrentUser(): Promise<UserResponseDTO> {

        const response = await api.get<UserResponseDTO>(
            "/api/auth/me"
        );

        return response.data;
    }

    // Registreert een nieuwe gebruiker.
    async register(account: RegisterDTO): Promise<UserResponseDTO> {

        const csrfToken = await csrfService.getCsrfToken();

        const response = await api.post<UserResponseDTO>(
            "/api/auth/register",
            account,
            {
                headers: {
                    "X-XSRF-TOKEN": csrfToken
                }
            }
        );

        return response.data;
    }

    // Logt de gebruiker in.
    async login(account: LoginDTO): Promise<UserResponseDTO> {

        const csrfToken = await csrfService.getCsrfToken();

        const response = await api.post<UserResponseDTO>(
            "/api/auth/login",
            account,
            {
                headers: {
                    "X-XSRF-TOKEN": csrfToken
                }
            }
        );

        return response.data;
    }

    // Logt de gebruiker uit.
    async logout(): Promise<void> {

        const csrfToken = await csrfService.getCsrfToken();

        await api.post(
            "/api/auth/logout",
            null,
            {
                headers: {
                    "X-XSRF-TOKEN": csrfToken
                }
            }
        );
    }
}

export const accountService = new AccountService();
