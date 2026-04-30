import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { recetasApi } from '../api/client';

const CATEGORIAS = ['Bebida', 'Alimento', 'Postre', 'Otro'];

function RecetaModal({ receta, onClose, onSave }) {
  const [form, setForm] = useState(
    receta
      ? { nombre: receta.nombre, categoria: receta.categoria, descripcion: receta.descripcion || '', margen: (receta.margen * 100).toFixed(0) }
      : { nombre: '', categoria: 'Bebida', descripcion: '', margen: '60' }
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await onSave({ ...form, margen: Number(form.margen) / 100 });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-md border border-border w-full max-w-md p-6">
        <h2 className="text-[16px] font-semibold mb-5">
          {receta ? 'Editar receta' : 'Nueva receta'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Nombre</label>
            <input
              className="input"
              value={form.nombre}
              onChange={(e) => set('nombre', e.target.value)}
              placeholder="Ej. Cafe Latte"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Categoria</label>
              <select
                className="input"
                value={form.categoria}
                onChange={(e) => set('categoria', e.target.value)}
              >
                {CATEGORIAS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Margen de ganancia (%)</label>
              <input
                className="input"
                type="number"
                min="1"
                max="99"
                value={form.margen}
                onChange={(e) => set('margen', e.target.value)}
                required
              />
            </div>
          </div>
          <div>
            <label className="label">Descripcion (opcional)</label>
            <textarea
              className="input resize-none"
              rows={2}
              value={form.descripcion}
              onChange={(e) => set('descripcion', e.target.value)}
              placeholder="Notas sobre la receta..."
            />
          </div>
          {error && <p className="text-danger text-[12px]">{error}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Guardando...' : 'Guardar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const TABS = ['Todas', 'Bebida', 'Alimento', 'Postre', 'Otro'];

function MargenBadge({ margen }) {
  const pct = (margen * 100).toFixed(0);
  const color = margen >= 0.55 ? 'text-success' : margen >= 0.45 ? 'text-warning' : 'text-danger';
  return <span className={`font-medium ${color}`}>{pct}%</span>;
}

export default function Recetas() {
  const [recetas, setRecetas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [tab, setTab] = useState('Todas');
  const navigate = useNavigate();

  const cargar = () =>
    recetasApi.listar().then(setRecetas).finally(() => setLoading(false));

  useEffect(() => { cargar(); }, []);

  const handleSave = async (data) => {
    if (modal?.receta) {
      await recetasApi.actualizar(modal.receta.id, data);
    } else {
      await recetasApi.crear(data);
    }
    cargar();
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!confirm('Eliminar esta receta?')) return;
    await recetasApi.eliminar(id);
    cargar();
  };

  const filtradas = tab === 'Todas' ? recetas : recetas.filter((r) => r.categoria === tab);

  return (
    <div>
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="section-title">Recetas</h1>
          <p className="page-subtitle">{recetas.length} recetas activas</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModal({ receta: null })}>
          Nueva receta
        </button>
      </div>

      <div className="flex border-b border-border mb-6">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2.5 text-[13px] border-b-2 -mb-px transition-colors ${
              tab === t
                ? 'border-ink text-ink font-medium'
                : 'border-transparent text-ink-muted hover:text-ink'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="card overflow-hidden">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              {['Nombre', 'Categoria', 'Ingredientes', 'Costo', 'Precio venta', 'Margen', ''].map((h) => (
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
                <td colSpan={7} className="px-5 py-8 text-center text-ink-muted text-sm">
                  Cargando...
                </td>
              </tr>
            )}
            {!loading && filtradas.length === 0 && (
              <tr>
                <td colSpan={7} className="px-5 py-8 text-center text-ink-muted text-sm">
                  No hay recetas en esta categoria.
                </td>
              </tr>
            )}
            {filtradas.map((r) => (
              <tr
                key={r.id}
                className="border-b border-border last:border-0 hover:bg-surface transition-colors cursor-pointer"
                onClick={() => navigate(`/recetas/${r.id}`)}
              >
                <td className="px-5 py-3.5 font-medium text-ink">{r.nombre}</td>
                <td className="px-5 py-3.5">
                  <span className="tag">{r.categoria}</span>
                </td>
                <td className="px-5 py-3.5 text-ink-soft">{r.ingredientes.length}</td>
                <td className="px-5 py-3.5 text-ink-soft">${r.costoTotal.toFixed(2)}</td>
                <td className="px-5 py-3.5 text-ink-soft">${r.precioVenta.toFixed(2)}</td>
                <td className="px-5 py-3.5">
                  <MargenBadge margen={r.margen} />
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                    <button
                      className="btn btn-ghost text-[12px] py-1 px-2"
                      onClick={() => setModal({ receta: r })}
                    >
                      Editar
                    </button>
                    <button
                      className="btn btn-ghost text-[12px] py-1 px-2 text-danger"
                      onClick={(e) => handleDelete(r.id, e)}
                    >
                      Eliminar
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal !== null && (
        <RecetaModal
          receta={modal.receta}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
