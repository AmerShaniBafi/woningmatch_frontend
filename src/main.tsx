import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";

import { AuthProvider } from "./authorization/authProvider";

import "./index.css";
import "./styles/Auth.css";
import "./styles/Property.css";

import App from "./App";

createRoot(document.getElementById("root")!).render(

    <StrictMode>

        <BrowserRouter>

            <AuthProvider>

                <App />

            </AuthProvider>

        </BrowserRouter>

    </StrictMode>
);