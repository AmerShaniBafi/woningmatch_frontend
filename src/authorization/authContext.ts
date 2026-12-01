
import { createContext } from "react";
import type { UserResponseDTO } from "../contracts/Account/UserResponseDTO";

export type AuthContextType = {

    user: UserResponseDTO | null;

    loading: boolean;

    authError: string;

    login: (
        email: string,
        password: string
    ) => Promise<void>;

    logout: () => Promise<void>;

    refreshUser: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextType | undefined>(
    undefined
);
