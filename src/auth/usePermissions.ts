import { useMemo } from "react";
import { jwtDecode } from "jwt-decode";
import { useAuth } from "./AuthContext";

export const CLAIMS_NS = "https://claims.infatlan";
const ROLES_CLAIM = `${CLAIMS_NS}/roles`;

export interface AccessTokenPayload {
  permissions?: string[];
  [ROLES_CLAIM]?: string[];
  [claim: string]: unknown;
}

/** Decodifica el access token. Devuelve null si no es JWT (p. ej. sin audience Auth0 emite un token opaco). */
export function decodeAccessToken(token?: string): AccessTokenPayload | null {
  if (!token) return null;
  try {
    return jwtDecode<AccessTokenPayload>(token);
  } catch {
    return null;
  }
}

export function usePermissions() {
  const { user } = useAuth();

  return useMemo(() => {
    const payload = decodeAccessToken(user?.access_token);
    const permissions = payload?.permissions ?? [];
    const roles = payload?.[ROLES_CLAIM] ?? [];
    return {
      permissions,
      roles,
      has: (perm: string) => permissions.includes(perm),
      hasRole: (role: string) => roles.includes(role),
    };
  }, [user?.access_token]);
}
