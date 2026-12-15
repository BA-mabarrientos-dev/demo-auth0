import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { UserManager, type User } from "oidc-client-ts";
import { oidcConfig } from "./oidc-config";

export const userManager = new UserManager(oidcConfig);

export interface LoginOptions {
  loginHint?: string;
  returnTo?: string;
}

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (opts?: LoginOptions) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    userManager.getUser().then((u) => {
      setUser(u);
      setIsLoading(false);
    });
    const onLoaded = (u: User) => setUser(u);
    const onUnloaded = () => setUser(null);
    const onRenewError = (e: Error) => console.warn("Silent renew falló:", e.message);
    userManager.events.addUserLoaded(onLoaded);
    userManager.events.addUserUnloaded(onUnloaded);
    userManager.events.addSilentRenewError(onRenewError);
    return () => {
      userManager.events.removeUserLoaded(onLoaded);
      userManager.events.removeUserUnloaded(onUnloaded);
      userManager.events.removeSilentRenewError(onRenewError);
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user && !user.expired,
        isLoading,
        login: (opts) =>
          userManager.signinRedirect({
            login_hint: opts?.loginHint || undefined,
            state: { returnTo: opts?.returnTo ?? "/" },
          }),
        // Estándar 10.3: el logout se propaga a Auth0, no solo borra tokens locales
        logout: () => userManager.signoutRedirect(),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth requiere <AuthProvider>");
  return ctx;
}
