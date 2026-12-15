import { useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { decodeAccessToken, usePermissions } from "../auth/usePermissions";

type Datos = Record<string, unknown>;

const TIMESTAMPS = ["iat", "exp", "auth_time", "nbf", "expires_at"];

function legible(datos: Datos): Datos {
  const out: Datos = { ...datos };
  for (const k of TIMESTAMPS) {
    if (typeof out[k] === "number") {
      out[k] = `${out[k]}  (${new Date((out[k] as number) * 1000).toLocaleString()})`;
    }
  }
  return out;
}

const fmt = (v: unknown) => (typeof v === "object" && v !== null ? JSON.stringify(v, null, 2) : String(v));

function Bloque({ titulo, nota, datos }: { titulo: string; nota?: string; datos: Datos }) {
  const [vista, setVista] = useState<"tabla" | "json">("tabla");
  const [copiado, setCopiado] = useState(false);
  const filas = Object.entries(datos).sort(([a], [b]) => a.localeCompare(b));
  const json = JSON.stringify(Object.fromEntries(filas), null, 2);

  const copiar = async () => {
    await navigator.clipboard.writeText(json);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 1500);
  };

  return (
    <section className="bloque">
      <div className="bloque-head">
        <h2>{titulo} <span>({filas.length})</span></h2>
        <div className="tabs">
          <button className={vista === "tabla" ? "on" : ""} onClick={() => setVista("tabla")}>Tabla</button>
          <button className={vista === "json" ? "on" : ""} onClick={() => setVista("json")}>JSON</button>
          <button onClick={copiar}>{copiado ? "¡Copiado!" : "Copiar JSON"}</button>
        </div>
      </div>
      {nota && <p className="nota">{nota}</p>}
      {vista === "tabla" ? (
        <table>
          <tbody>
            {filas.map(([k, v]) => (
              <tr key={k}>
                <th>{k}</th>
                <td><pre>{fmt(v)}</pre></td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <pre className="json">{json}</pre>
      )}
    </section>
  );
}

export function HomePage() {
  const { user, logout } = useAuth();
  const { permissions, roles } = usePermissions();
  if (!user) return null;

  // Estándar 2.3: el frontend muestra la identidad desde el ID token (profile), no desde el access token
  const p = user.profile;
  const nombre = p.given_name || p.name || p.nickname || p.email;
  const access = decodeAccessToken(user.access_token);

  return (
    <div className="home">
      <h1 className="hola">Hola, {nombre}</h1>
      <button className="link" onClick={() => logout()}>Cerrar sesión</button>

      <div className="datos">
        <Bloque
          titulo="Perfil (ID token + /userinfo)"
          datos={legible(p as Datos)}
        />
        <Bloque
          titulo="Permisos y roles"
          nota="Para mostrar/ocultar UI (estándar 7.2). El backend los vuelve a validar siempre."
          datos={{ permissions, roles }}
        />
        {access ? (
          <Bloque
            titulo="Access token (decodificado)"
            nota="Es para el backend. Aquí solo se muestra para depurar."
            datos={legible(access)}
          />
        ) : (
          <p className="nota">
            El access token no es JWT: configurá VITE_AUTH0_AUDIENCE con el identifier de tu API para
            recibir permisos y roles.
          </p>
        )}
        <Bloque
          titulo="Sesión"
          datos={legible({
            token_type: user.token_type,
            scope: user.scope,
            expires_at: user.expires_at,
            expires_in: user.expires_in,
            refresh_token: user.refresh_token ? "(presente)" : "(no emitido)",
          })}
        />
      </div>
    </div>
  );
}
