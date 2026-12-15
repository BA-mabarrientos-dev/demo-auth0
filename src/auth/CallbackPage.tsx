import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import type { User } from "oidc-client-ts";
import { userManager } from "./AuthContext";

// El code solo se puede canjear una vez; evita el doble efecto de StrictMode en dev.
let pending: Promise<User> | null = null;

export function CallbackPage() {
  const navigate = useNavigate();

  useEffect(() => {
    pending ??= userManager.signinRedirectCallback();
    pending
      .then((u) => {
        const returnTo = (u.state as { returnTo?: string } | undefined)?.returnTo ?? "/";
        navigate(returnTo, { replace: true });
      })
      .catch((e) => {
        console.error(e);
        navigate("/login-error", { replace: true, state: { message: String(e?.message ?? e) } });
      })
      .finally(() => {
        pending = null;
      });
  }, [navigate]);

  return (
    <div className="page">
      <div className="spinner" aria-label="Procesando" />
      <p className="msg">Procesando inicio de sesión...</p>
    </div>
  );
}
