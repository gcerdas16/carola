import { useEffect, useState } from 'react';
import { ingredientesApi } from '../api/client';

const UNIDADES = ['g', 'kg', 'ml', 'L', 'unidad', 'taza', 'cucharada', 'cucharadita'];

function IngredienteModal({ ingrediente, onClose, onSave }) {
  const [form, setForm] = useState(
    ingrediente || { nombre: '', unidad: 'g', costoPorUnidad: '' }
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await onSave({ ...form, costoPorUnidad: Number(form.costoPorUnidad) });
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
          {ingrediente ? 'Editar ingrediente' : 'Nuevo ingrediente'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Nombre</label>
            <input
              className="input"
              value={form.nombre}
              onChange={(e) => set('nombre', e.target.value)}
              placeholder="Ej. Cafe molido"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Unidad</label>
              <select
                className="input"
                value={form.unidad}
                onChange={(e) => set('unidad', e.target.value)}
              >
                {UNIDADES.map((u) => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Costo por unidad ($)</label>
              <input
                className="input"
                type="number"
                step="0.0001"
                min="0"
                value={form.costoPorUnidad}
                onChange={(e) => set('costoPorUnidad', e.target.value)}
                placeholder="0.00"
                required
              />
            </div>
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

export default function Ingredientes() {
  const [ingredientes, setIngredientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [search, setSearch] = useState('');

  const cargar = () =>
    ingredientesApi.listar().then(setIngredientes).finally(() => setLoading(false));

  useEffect(() => { cargar(); }, []);

  const handleSave = async (data) => {
    if (modal?.ingrediente) {
      await ingredientesApi.actualizar(modal.ingrediente.id, data);
    } else {
      await ingredientesApi.crear(data);
    }
    cargar();
  };

  const handleDelete = async (id) => {
    if (!confirm('Eliminar este ingrediente?')) return;
    await ingredientesApi.eliminar(id);
    cargar();
  };

  const filtrados = ingredientes.filter((i) =>
    i.nombre.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="section-title">Ingredientes</h1>
          <p className="page-subtitle">{ingredientes.length} ingredientes registrados</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModal({ ingrediente: null })}>
          Nuevo ingrediente
        </button>
      </div>

      <div className="mb-4">
        <input
          className="input max-w-xs"
          placeholder="Buscar ingrediente..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="card overflow-hidden">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              {['Nombre', 'Unidad', 'Costo por unidad', 'Acciones'].map((h) => (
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
                <td colSpan={4} className="px-5 py-8 text-center text-ink-muted text-sm">
                  Cargando...
                </td>
              </tr>
            )}
            {!loading && filtrados.length === 0 && (
              <tr>
                <td colSpan={4} className="px-5 py-8 text-center text-ink-muted text-sm">
                  No se encontraron ingredientes.
                </td>
              </tr>
            )}
            {filtrados.map((ing) => (
              <tr key={ing.id} className="border-b border-border last:border-0 hover:bg-surface transition-colors">
                <td className="px-5 py-3.5 font-medium text-ink">{ing.nombre}</td>
                <td className="px-5 py-3.5 text-ink-soft">
                  <span className="tag">{ing.unidad}</span>
                </td>
                <td className="px-5 py-3.5 text-ink-soft">
                  ${Number(ing.costoPorUnidad).toFixed(4)}
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex gap-2">
                    <button
                      className="btn btn-ghost text-[12px] py-1 px-2"
                      onClick={() => setModal({ ingrediente: ing })}
                    >
                      Editar
                    </button>
                    <button
                      className="btn btn-ghost text-[12px] py-1 px-2 text-danger hover:text-danger"
                      onClick={() => handleDelete(ing.id)}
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
        <IngredienteModal
          ingrediente={modal.ingrediente}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
