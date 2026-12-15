import { useState, type FormEvent } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export function LoginPage() {
  const { login, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();
  const [usuario, setUsuario] = useState("");
  const [enviando, setEnviando] = useState(false);
  const returnTo = (location.state as { from?: string } | null)?.from ?? "/";

  if (!isLoading && isAuthenticated) return <Navigate to={returnTo} replace />;

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setEnviando(true);
    await login({ loginHint: usuario.trim(), returnTo });
  };

  return (
    <div className="page">
      <main className="card">
        <div className="badge" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <rect x="5" y="10" width="14" height="10" rx="2" />
            <path d="M8 10V7a4 4 0 0 1 8 0v3" />
          </svg>
        </div>
        <h1 className="title">Demo Login</h1>
        <p className="subtitle">
          Demo de inicio de sesión con Microsoft Entra ID a través de Auth0.
        </p>

        <form onSubmit={onSubmit} noValidate>
          <label className="label" htmlFor="usuario">Usuario</label>
          <div className="input-wrap">
            <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
            </svg>
            <input
              id="usuario"
              type="email"
              autoComplete="username"
              placeholder="usuario@empresa.com"
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
            />
          </div>
          <p className="hint">La contraseña se ingresa en la pantalla segura de Microsoft.</p>

          <button className="btn" type="submit" disabled={enviando}>
            {enviando ? "Redirigiendo…" : "Iniciar sesión"}
          </button>
        </form>
      </main>
      <footer className="footer">Demo · Auth0 + Microsoft Entra ID</footer>
    </div>
  );
}
