# DemoLoginAuth0

Login con Auth0 federado a Microsoft Entra ID, implementado según el
**Estándar Corporativo OAuth 2.0 / OIDC / Auth0** (sección 8, frontend).

- React 19 + TypeScript + Vite
- `oidc-client-ts` (sin SDK de Auth0), `react-router-dom`, `axios`, `jwt-decode`
- Authorization Code + PKCE (S256), `scope=openid profile email offline_access`
- Tokens en `sessionStorage` (10.1), logout federado con `signoutRedirect` (10.3)

## Estructura

```
src/auth/oidc-config.ts     8.2  Configuración OIDC (solo variables VITE_*)
src/auth/AuthContext.tsx    8.3  UserManager + useAuth
src/auth/CallbackPage.tsx   8.4  Canje del code
src/auth/usePermissions.ts  8.5  permissions / roles desde el access token
src/auth/RequireAuth.tsx    8.6  Guardia de rutas
src/api/client.ts           8.7  Axios con Bearer y renovación en 401
src/main.tsx                8.8  Rutas
silent-renew.html           8.9  Renovación silenciosa (se compila con Vite)
```

## Correr

```bash
npm install
copy .env.example .env.development   # llenar valores
npm run dev                          # http://localhost:3000
```

## Auth0 (Application tipo Single Page Application)

| Campo | Valor |
|---|---|
| Allowed Callback URLs | `http://localhost:3000/callback` |
| Allowed Logout URLs | `http://localhost:3000` |
| Allowed Web Origins | `http://localhost:3000` |
| Refresh Token Rotation | Activado (estándar 10.2) |

Para recibir `permissions` y `https://claims.infatlan/roles` en el access token:
crear la API `api-{nombre-app}` con audience `https://api.{nombreapp}/` y RBAC activado,
poner esa audience en `VITE_AUTH0_AUDIENCE` y activar la Post-Login Action del Anexo A.
