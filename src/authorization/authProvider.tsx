
import {
    useCallback,
    useEffect,
    useState,
    type ReactNode
} from "react";

import { isAxiosError } from "axios";

import { accountService } from "../services/AccountService";
import type { UserResponseDTO } from "../contracts/Account/UserResponseDTO";
import { AuthContext } from "./authContext";

export function AuthProvider({ children }: { children: ReactNode }) {

    const [user, setUser] = useState<UserResponseDTO | null>(null);
    const [loading, setLoading] = useState(true);
    const [authError, setAuthError] = useState("");

    // Controleert de huidige authenticatiestatus.
    const refreshUser = useCallback(async () => {

        setLoading(true);
        setAuthError("");

        try {

            const currentUser = await accountService.getCurrentUser();

            setUser(currentUser);

        } catch (error: unknown) {

            setUser(null);

            if (
                !isAxiosError(error) ||
                error.response?.status !== 401
            ) {
                setAuthError(
                    "De authenticatiestatus kon niet worden gecontroleerd."
                );
            }

        } finally {

            setLoading(false);
        }

    }, []);

    // Controleert de gebruiker bij het openen van de applicatie.
    useEffect(() => {

        void refreshUser();

    }, [refreshUser]);

    // Logt de gebruiker in en werkt de authenticatiestate bij.
    const login = async (email: string, password: string) => {

        const loggedInUser = await accountService.login({
            email,
            password
        });

        setAuthError("");
        setUser(loggedInUser);
    };

    // Logt de gebruiker uit en verwijdert de lokale gebruikersgegevens.
    const logout = async () => {

        await accountService.logout();

        setAuthError("");
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                authError,
                login,
                logout,
                refreshUser
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}
