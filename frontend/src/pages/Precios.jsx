import { useEffect, useState } from 'react';
import { recetasApi } from '../api/client';

function MargenBadge({ margen }) {
  const pct = (margen * 100).toFixed(0);
  const color = margen >= 0.55 ? 'text-success' : margen >= 0.45 ? 'text-warning' : 'text-danger';
  return <span className={`font-medium ${color}`}>{pct}%</span>;
}

export default function Precios() {
  const [recetas, setRecetas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [margenGlobal, setMargenGlobal] = useState('');

  const cargar = () =>
    recetasApi.listar().then(setRecetas).finally(() => setLoading(false));

  useEffect(() => { cargar(); }, []);

  const handleAplicarMargen = async () => {
    const margen = Number(margenGlobal) / 100;
    if (!margenGlobal || margen <= 0 || margen >= 1) return;
    if (!confirm(`Aplicar ${margenGlobal}% a todas las recetas?`)) return;
    await Promise.all(recetas.map((r) => recetasApi.actualizar(r.id, { margen })));
    cargar();
  };

  const handleMargenIndividual = async (receta, nuevoMargen) => {
    const margen = Number(nuevoMargen) / 100;
    if (margen <= 0 || margen >= 1) return;
    await recetasApi.actualizar(receta.id, { margen });
    cargar();
  };

  return (
    <div>
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="section-title">Precios de venta</h1>
          <p className="page-subtitle">Costos y margenes por receta</p>
        </div>
      </div>

      <div className="card p-4 mb-6 flex items-end gap-3">
        <div>
          <label className="label">Aplicar margen global (%)</label>
          <input
            className="input w-36"
            type="number"
            min="1"
            max="99"
            placeholder="Ej. 60"
            value={margenGlobal}
            onChange={(e) => setMargenGlobal(e.target.value)}
          />
        </div>
        <button className="btn btn-outline" onClick={handleAplicarMargen}>
          Aplicar a todas
        </button>
        <p className="text-[12px] text-ink-muted pb-0.5">
          Precio = Costo / (1 - Margen)
        </p>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              {['Receta', 'Categoria', 'Costo', 'Margen (%)', 'Precio sugerido', 'Ganancia'].map((h) => (
                <th
                  key={h}
                  className="text-left text-2xs font-medium uppercase tracking-[0.06em] text-ink-muted px-5 py-3 border-b border-border bg-surface"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={6} className="px-5 py-8 text-center text-ink-muted text-sm">
                  Cargando...
                </td>
              </tr>
            )}
            {!loading && recetas.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-8 text-center text-ink-muted text-sm">
                  No hay recetas. Agrega recetas con ingredientes primero.
                </td>
              </tr>
            )}
            {recetas.map((r) => {
              const ganancia = r.precioVenta - r.costoTotal;
              return (
                <tr key={r.id} className="border-b border-border last:border-0 hover:bg-surface transition-colors">
                  <td className="px-5 py-3.5 font-medium text-ink">{r.nombre}</td>
                  <td className="px-5 py-3.5">
                    <span className="tag">{r.categoria}</span>
                  </td>
                  <td className="px-5 py-3.5 text-ink-soft">${r.costoTotal.toFixed(2)}</td>
                  <td className="px-5 py-3.5">
                    <MargenInput
                      value={(r.margen * 100).toFixed(0)}
                      onBlur={(val) => handleMargenIndividual(r, val)}
                    />
                  </td>
                  <td className="px-5 py-3.5 font-medium text-ink">${r.precioVenta.toFixed(2)}</td>
                  <td className="px-5 py-3.5">
                    <span className="text-success font-medium">${ganancia.toFixed(2)}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function MargenInput({ value, onBlur }) {
  const [val, setVal] = useState(value);

  useEffect(() => { setVal(value); }, [value]);

  return (
    <input
      className="w-16 px-2 py-1 text-[13px] border border-border rounded bg-white text-ink text-center focus:border-ink outline-none"
      type="number"
      min="1"
      max="99"
      value={val}
      onChange={(e) => setVal(e.target.value)}
      onBlur={() => onBlur(val)}
    />
  );
}
