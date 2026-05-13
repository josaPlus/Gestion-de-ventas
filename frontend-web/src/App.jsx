import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useEffect } from 'react';
import { restoreSession } from './redux/slices/auth.slice';

// Páginas
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ClientesList from './pages/ClientesList';
import ClienteForm from './pages/ClienteForm';
import VentaNueva from './pages/VentaNueva';
import VentasHistorial from './pages/VentasHistorial';
import EditarVenta from './pages/EditarVenta';
import PagosGestion from './pages/PagosGestion';
import Reportes from './pages/Reportes';
import ReporteVentasDetallado from './pages/ReporteVentasDetallado';
import GestionBackups from './pages/GestionBackups';
import ExportarRegistroCompleto from './pages/ExportarRegistroCompleto';
import NotasRemision from './pages/NotasRemision';

// Componentes
import Layout from './components/Layout';
import Toast from './components/Toast';

// Rutas protegidas
function PrivateRoute({ children }) {
  const { isAuthenticated } = useSelector(state => state.auth);
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

export default function App() {
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector(state => state.auth);

  useEffect(() => {
    // Restaurar sesión desde localStorage
    dispatch(restoreSession());
  }, [dispatch]);

  return (
    <Router>
      <Toast />
      <Routes>
        {/* Login - sin protección */}
        <Route path="/login" element={<Login />} />

        {/* Rutas protegidas con Layout */}
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <Layout>
                <Dashboard />
              </Layout>
            </PrivateRoute>
          }
        />
        <Route
          path="/clientes"
          element={
            <PrivateRoute>
              <Layout>
                <ClientesList />
              </Layout>
            </PrivateRoute>
          }
        />
        <Route
          path="/clientes/nuevo"
          element={
            <PrivateRoute>
              <Layout>
                <ClienteForm />
              </Layout>
            </PrivateRoute>
          }
        />
        <Route
          path="/clientes/:id/editar"
          element={
            <PrivateRoute>
              <Layout>
                <ClienteForm />
              </Layout>
            </PrivateRoute>
          }
        />
        <Route
          path="/ventas/nueva"
          element={
            <PrivateRoute>
              <Layout>
                <VentaNueva />
              </Layout>
            </PrivateRoute>
          }
        />
        <Route
          path="/ventas"
          element={
            <PrivateRoute>
              <Layout>
                <VentasHistorial />
              </Layout>
            </PrivateRoute>
          }
        />
        <Route
          path="/notas"
          element={
            <PrivateRoute>
              <Layout>
                <NotasRemision />
              </Layout>
            </PrivateRoute>
          }
        />
        <Route
          path="/ventas/:id/editar"
          element={
            <PrivateRoute>
              <Layout>
                <EditarVenta />
              </Layout>
            </PrivateRoute>
          }
        />
        <Route
          path="/pagos"
          element={
            <PrivateRoute>
              <Layout>
                <PagosGestion />
              </Layout>
            </PrivateRoute>
          }
        />
        <Route
          path="/reportes"
          element={
            <PrivateRoute>
              <Layout>
                <Reportes />
              </Layout>
            </PrivateRoute>
          }
        />
        <Route
          path="/reportes/ventas-detallado"
          element={
            <PrivateRoute>
              <Layout>
                <ReporteVentasDetallado />
              </Layout>
            </PrivateRoute>
          }
        />
        <Route
          path="/backups"
          element={
            <PrivateRoute>
              <Layout>
                <GestionBackups />
              </Layout>
            </PrivateRoute>
          }
        />
        <Route
          path="/exportar-registro"
          element={
            <PrivateRoute>
              <Layout>
                <ExportarRegistroCompleto />
              </Layout>
            </PrivateRoute>
          }
        />

        {/* Default */}
        <Route path="/" element={<Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
