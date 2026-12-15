import { WebStorageStateStore, type UserManagerSettings } from "oidc-client-ts";

const env = import.meta.env;
const authority = env.VITE_AUTH0_DOMAIN.replace(/\/$/, "");

export const oidcConfig: UserManagerSettings = {
  authority, // ej. https://infatlan-dev.us.auth0.com
  client_id: env.VITE_AUTH0_CLIENT_ID,
  redirect_uri: `${window.location.origin}/callback`,
  post_logout_redirect_uri: window.location.origin,
  silent_redirect_uri: `${window.location.origin}/silent-renew.html`,
  extraQueryParams: {
    ...(env.VITE_AUTH0_AUDIENCE ? { audience: env.VITE_AUTH0_AUDIENCE } : {}), // ej. https://api.modulolealtad/
    ...(env.VITE_AUTH0_CONNECTION ? { connection: env.VITE_AUTH0_CONNECTION } : {}),
  },
  response_type: "code", // Authorization Code + PKCE (estándar 4)
  scope: "openid profile email offline_access",
  automaticSilentRenew: true,
  loadUserInfo: true,
  // Estándar 10.1: sessionStorage (default de oidc-client-ts, tolerado en apps internas). Nunca localStorage.
  userStore: new WebStorageStateStore({ store: window.sessionStorage }),
  // Si el tenant no publica end_session_endpoint en el discovery, se usa el logout OIDC de Auth0 (estándar 10.3).
  metadataSeed: { end_session_endpoint: `${authority}/oidc/logout` },
};
