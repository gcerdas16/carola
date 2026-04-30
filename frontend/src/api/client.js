const BASE = import.meta.env.VITE_API_URL || '/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  if (res.status === 204) return null;
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error en la solicitud');
  return data;
}

export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: 'POST', body }),
  put: (path, body) => request(path, { method: 'PUT', body }),
  delete: (path) => request(path, { method: 'DELETE' }),
};

export const ingredientesApi = {
  listar: () => api.get('/ingredientes'),
  obtener: (id) => api.get(`/ingredientes/${id}`),
  crear: (data) => api.post('/ingredientes', data),
  actualizar: (id, data) => api.put(`/ingredientes/${id}`, data),
  eliminar: (id) => api.delete(`/ingredientes/${id}`),
};

export const recetasApi = {
  listar: () => api.get('/recetas'),
  obtener: (id) => api.get(`/recetas/${id}`),
  crear: (data) => api.post('/recetas', data),
  actualizar: (id, data) => api.put(`/recetas/${id}`, data),
  eliminar: (id) => api.delete(`/recetas/${id}`),
  agregarIngrediente: (id, data) => api.post(`/recetas/${id}/ingredientes`, data),
  actualizarIngrediente: (id, ingId, data) => api.put(`/recetas/${id}/ingredientes/${ingId}`, data),
  eliminarIngrediente: (id, ingId) => api.delete(`/recetas/${id}/ingredientes/${ingId}`),
};

export const dashboardApi = {
  resumen: () => api.get('/dashboard'),
};
