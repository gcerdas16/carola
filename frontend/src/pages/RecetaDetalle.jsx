import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { recetasApi, ingredientesApi } from '../api/client';

function AgregarIngredienteModal({ recetaId, existentes, onClose, onSave }) {
  const [ingredientes, setIngredientes] = useState([]);
  const [form, setForm] = useState({ ingredienteId: '', cantidad: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    ingredientesApi.listar().then((all) => {
      const usadosIds = existentes.map((e) => e.ingrediente.id);
      setIngredientes(all.filter((i) => !usadosIds.includes(i.id)));
    });
  }, [existentes]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await onSave({ ingredienteId: Number(form.ingredienteId), cantidad: Number(form.cantidad) });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const seleccionado = ingredientes.find((i) => i.id === Number(form.ingredienteId));

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-md border border-border w-full max-w-sm p-6">
        <h2 className="text-[16px] font-semibold mb-5">Agregar ingrediente</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Ingrediente</label>
            <select
              className="input"
              value={form.ingredienteId}
              onChange={(e) => setForm((f) => ({ ...f, ingredienteId: e.target.value }))}
              required
            >
              <option value="">Seleccionar...</option>
              {ingredientes.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.nombre} ({i.unidad})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">
              Cantidad {seleccionado ? `(${seleccionado.unidad})` : ''}
            </label>
            <input
              className="input"
              type="number"
              step="0.001"
              min="0"
              value={form.cantidad}
              onChange={(e) => setForm((f) => ({ ...f, cantidad: e.target.value }))}
              placeholder="0"
              required
            />
            {seleccionado && form.cantidad && (
              <p className="text-[12px] text-ink-muted mt-1">
                Costo: ${(Number(form.cantidad) * seleccionado.costoPorUnidad).toFixed(4)}
              </p>
            )}
          </div>
          {error && <p className="text-danger text-[12px]">{error}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Agregando...' : 'Agregar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function RecetaDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [receta, setReceta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalAgregar, setModalAgregar] = useState(false);

  const cargar = () =>
    recetasApi.obtener(id).then(setReceta).finally(() => setLoading(false));

  useEffect(() => { cargar(); }, [id]);

  const handleAgregarIngrediente = async (data) => {
    await recetasApi.agregarIngrediente(id, data);
    cargar();
  };

  const handleEliminarIngrediente = async (ingId) => {
    if (!confirm('Quitar este ingrediente de la receta?')) return;
    await recetasApi.eliminarIngrediente(id, ingId);
    cargar();
  };

  if (loading) return <p className="text-ink-muted text-sm">Cargando...</p>;
  if (!receta) return <p className="text-ink-muted text-sm">Receta no encontrada.</p>;

  return (
    <div>
      <button
        className="text-[13px] text-ink-muted hover:text-ink mb-6 transition-colors"
        onClick={() => navigate('/recetas')}
      >
        Recetas
      </button>

      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="section-title">{receta.nombre}</h1>
          <div className="flex items-center gap-2 mt-1">
            <span className="tag">{receta.categoria}</span>
            {receta.descripcion && (
              <span className="text-[13px] text-ink-muted">{receta.descripcion}</span>
            )}
          </div>
        </div>
        <button className="btn btn-primary" onClick={() => setModalAgregar(true)}>
          Agregar ingrediente
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="card p-4">
          <div className="text-2xs font-medium uppercase tracking-[0.06em] text-ink-muted">Costo total</div>
          <div className="text-[22px] font-semibold mt-1 text-ink">${receta.costoTotal.toFixed(4)}</div>
        </div>
        <div className="card p-4">
          <div className="text-2xs font-medium uppercase tracking-[0.06em] text-ink-muted">Precio de venta</div>
          <div className="text-[22px] font-semibold mt-1 text-ink">${receta.precioVenta.toFixed(2)}</div>
        </div>
        <div className="card p-4">
          <div className="text-2xs font-medium uppercase tracking-[0.06em] text-ink-muted">Margen</div>
          <div className="text-[22px] font-semibold mt-1 text-success">
            {(receta.margen * 100).toFixed(0)}%
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-border">
          <h2 className="text-[14px] font-medium">Ingredientes</h2>
        </div>
        <table className="w-full border-collapse">
          <thead>
            <tr>
              {['Ingrediente', 'Cantidad', 'Unidad', 'Costo unitario', 'Subtotal', ''].map((h) => (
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
            {receta.ingredientes.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-6 text-center text-ink-muted text-sm">
                  Sin ingredientes. Agrega el primero.
                </td>
              </tr>
            )}
            {receta.ingredientes.map((ri) => {
              const subtotal = ri.cantidad * ri.ingrediente.costoPorUnidad;
              return (
                <tr key={ri.id} className="border-b border-border last:border-0 hover:bg-surface transition-colors">
                  <td className="px-5 py-3.5 font-medium text-ink">{ri.ingrediente.nombre}</td>
                  <td className="px-5 py-3.5 text-ink-soft">{ri.cantidad}</td>
                  <td className="px-5 py-3.5">
                    <span className="tag">{ri.ingrediente.unidad}</span>
                  </td>
                  <td className="px-5 py-3.5 text-ink-soft">
                    ${Number(ri.ingrediente.costoPorUnidad).toFixed(4)}
                  </td>
                  <td className="px-5 py-3.5 text-ink-soft">${subtotal.toFixed(4)}</td>
                  <td className="px-5 py-3.5">
                    <button
                      className="btn btn-ghost text-[12px] py-1 px-2 text-danger"
                      onClick={() => handleEliminarIngrediente(ri.ingrediente.id)}
                    >
                      Quitar
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {modalAgregar && (
        <AgregarIngredienteModal
          recetaId={id}
          existentes={receta.ingredientes}
          onClose={() => setModalAgregar(false)}
          onSave={handleAgregarIngrediente}
        />
      )}
    </div>
  );
}
