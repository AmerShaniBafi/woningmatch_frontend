
import { useState } from "react";

type PasswordInputProps = {
    id: string;
    label: string;
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    autoComplete: "current-password" | "new-password";
    minLength?: number;
};

function PasswordInput({
                           id,
                           label,
                           value,
                           onChange,
                           placeholder,
                           autoComplete,
                           minLength
                       }: PasswordInputProps) {

    const [showPassword, setShowPassword] = useState(false);

    return (
        <div className="form-field">
            <label htmlFor={id}>{label}</label>

            <div className="password-field">
                <input
                    id={id}
                    name={id}
                    type={showPassword ? "text" : "password"}
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    placeholder={placeholder}
                    autoComplete={autoComplete}
                    minLength={minLength}
                    required
                />

                <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                        showPassword
                            ? "Verberg wachtwoord"
                            : "Toon wachtwoord"
                    }
                >
                    {showPassword ? "Verberg" : "Toon"}
                </button>
            </div>
        </div>
    );
}

export default PasswordInput;
