import { useEffect, useState } from 'react';
import { dashboardApi } from '../api/client';

function StatCard({ label, value, sub }) {
  return (
    <div className="card p-5">
      <div className="text-2xs font-medium uppercase tracking-[0.06em] text-ink-muted">{label}</div>
      <div className="text-[26px] font-semibold tracking-tight mt-1.5 text-ink">{value}</div>
      {sub && <div className="text-[12px] text-ink-subtle mt-1">{sub}</div>}
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    dashboardApi
      .resumen()
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="mb-8">
        <h1 className="section-title">Resumen</h1>
        <p className="page-subtitle">Vista general de la cafetería</p>
      </div>

      {loading && <p className="text-ink-muted text-sm">Cargando...</p>}
      {error && <p className="text-danger text-sm">Error al cargar datos: {error}</p>}

      {data && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Recetas activas" value={data.totalRecetas} sub="recetas" />
          <StatCard label="Ingredientes" value={data.totalIngredientes} sub="registrados" />
          <StatCard
            label="Costo promedio"
            value={`$${data.costoPromedio.toFixed(2)}`}
            sub="por receta"
          />
          <StatCard
            label="Margen promedio"
            value={`${data.margenPromedio}%`}
            sub="bruto"
          />
        </div>
      )}

      {!loading && !error && data?.totalRecetas === 0 && (
        <div className="mt-10 border border-border rounded-md p-8 text-center">
          <p className="text-ink-muted text-sm">No hay recetas registradas aun.</p>
          <p className="text-ink-subtle text-[12px] mt-1">Comienza agregando ingredientes y recetas.</p>
        </div>
      )}
    </div>
  );
}
