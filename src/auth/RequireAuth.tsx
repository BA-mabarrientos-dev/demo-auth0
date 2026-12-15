import type { ReactElement } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { usePermissions } from "./usePermissions";

interface Props {
  children: ReactElement;
  permission?: string;
}

export function RequireAuth({ children, permission }: Props) {
  const { isAuthenticated, isLoading } = useAuth();
  const { has } = usePermissions();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="page">
        <div className="spinner" aria-label="Cargando" />
      </div>
    );
  }

  if (!isAuthenticated) {
    // Pantalla de login propia; el login real sigue siendo signinRedirect (Auth0 Universal Login)
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (permission && !has(permission)) {
    return <Navigate to="/no-autorizado" replace />;
  }

  return children;
}
