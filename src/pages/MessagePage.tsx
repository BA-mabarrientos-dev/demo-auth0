import { Link, useLocation } from "react-router-dom";

export function MessagePage({ titulo, texto }: { titulo: string; texto?: string }) {
  const location = useLocation();
  const detalle = (location.state as { message?: string } | null)?.message;

  return (
    <div className="page">
      <main className="card centrado">
        <h1 className="title">{titulo}</h1>
        {texto && <p className="subtitle">{texto}</p>}
        {detalle && <pre className="detalle">{detalle}</pre>}
        <Link className="btn btn-link" to="/login">Volver al inicio</Link>
      </main>
    </div>
  );
}
