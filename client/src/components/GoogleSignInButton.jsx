import { useEffect, useRef, useState } from "react";

function GoogleSignInButton({ onCredential, disabled = false }) {
    const buttonRef = useRef(null);
    const onCredentialRef = useRef(onCredential);
    const [gsiReady, setGsiReady] = useState(false);

    onCredentialRef.current = onCredential;

    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

    useEffect(() => {
        if (!clientId) return undefined;

        let cancelled = false;
        let pollTimer = null;

        const initGsi = () => {
            if (cancelled || !buttonRef.current || !window.google?.accounts?.id) {
                return false;
            }

            window.google.accounts.id.initialize({
                client_id: clientId,
                callback: (response) => {
                    if (response?.credential) {
                        onCredentialRef.current(response.credential);
                    }
                },
            });

            buttonRef.current.innerHTML = "";
            window.google.accounts.id.renderButton(buttonRef.current, {
                type: "standard",
                theme: "outline",
                size: "large",
                text: "continue_with",
                shape: "rectangular",
                width: Math.min(buttonRef.current.offsetWidth || 360, 400),
            });

            setGsiReady(true);
            return true;
        };

        if (!initGsi()) {
            pollTimer = window.setInterval(() => {
                if (initGsi()) {
                    window.clearInterval(pollTimer);
                }
            }, 200);
        }

        return () => {
            cancelled = true;
            if (pollTimer) window.clearInterval(pollTimer);
        };
    }, [clientId]);

    return (
        <div className="google-auth-section">
            <div className="auth-divider" role="separator">
                <span>OR</span>
            </div>
            {clientId ? (
                <div
                    className={`google-signin-wrap ${disabled ? "google-signin-disabled" : ""}`}
                    aria-busy={disabled}
                >
                    <div ref={buttonRef} className="google-signin-target" />
                    {!gsiReady && (
                        <button className="button google-fallback-btn" type="button" disabled>
                            Continue with Google
                        </button>
                    )}
                </div>
            ) : (
                <p className="field-hint" style={{ textAlign: "center" }}>
                    Google Sign-In is unavailable (VITE_GOOGLE_CLIENT_ID not set).
                </p>
            )}
        </div>
    );
}

export default GoogleSignInButton;
