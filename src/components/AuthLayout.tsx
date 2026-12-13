
import type { ReactNode } from "react";
import Brand from "./Brand";

type AuthLayoutProps = {
    children: ReactNode;
    eyebrow: string;
    title: ReactNode;
    subtitle: string;
    visualTag: string;
    visualTitle: ReactNode;
    visualDescription: string;
    previewLabel: string;
    previewTitle: string;
    previewDescription: string;
    contentClassName?: string;
};

function AuthLayout({
                        children,
                        eyebrow,
                        title,
                        subtitle,
                        visualTag,
                        visualTitle,
                        visualDescription,
                        previewLabel,
                        previewTitle,
                        previewDescription,
                        contentClassName = ""
                    }: AuthLayoutProps) {

    return (
        <main className="auth-page">

            <section className="auth-panel">

                <Brand />

                <div className={`auth-content ${contentClassName}`}>

                    <div className="auth-eyebrow">
                        {eyebrow}
                    </div>

                    <h1>{title}</h1>

                    <p className="auth-subtitle">
                        {subtitle}
                    </p>

                    {children}

                </div>

                <p className="auth-footer">
                    © 2026 WoningMatch
                </p>

            </section>

            <aside className="auth-visual">

                <div className="visual-decoration visual-decoration-one" />
                <div className="visual-decoration visual-decoration-two" />

                <div className="visual-content">

                    <div className="visual-tag">
                        {visualTag}
                    </div>

                    <h2>{visualTitle}</h2>

                    <p>{visualDescription}</p>

                    <div className="visual-preview">

                        <div className="preview-icon">⌂</div>

                        <div>
                            <span className="preview-label">
                                {previewLabel}
                            </span>

                            <strong>{previewTitle}</strong>

                            <small>{previewDescription}</small>
                        </div>

                        <span className="preview-check">✓</span>

                    </div>

                </div>

                <div className="visual-bottom">
                    WoningMatch — Vind jouw plek.
                </div>

            </aside>

        </main>
    );
}

export default AuthLayout;
