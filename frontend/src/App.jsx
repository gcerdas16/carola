import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Recetas from './pages/Recetas';
import RecetaDetalle from './pages/RecetaDetalle';
import Ingredientes from './pages/Ingredientes';
import Precios from './pages/Precios';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="recetas" element={<Recetas />} />
        <Route path="recetas/:id" element={<RecetaDetalle />} />
        <Route path="ingredientes" element={<Ingredientes />} />
        <Route path="precios" element={<Precios />} />
      </Route>
    </Routes>
  );
}
