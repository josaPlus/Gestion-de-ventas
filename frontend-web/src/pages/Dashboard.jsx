import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchVentasThunk } from '../redux/thunks/ventasThunks';
import { fetchClientesThunk } from '../redux/thunks/clientesThunks';
import Card from '../components/Card';
import Badge from '../components/Badge';
import GenerarNotaRemisionModal from '../components/GenerarNotaRemisionModal';
import { TrendingUp, Users, ShoppingCart, DollarSign, FileText } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
  const dispatch = useDispatch();
  const { ventas, loading: ventasLoading } = useSelector(state => state.ventas);
  const { clientes, loading: clientesLoading } = useSelector(state => state.clientes);

  const [metrics, setMetrics] = useState({
    ventasHoy: 0,
    ventasMes: 0,
    clientesActivos: 0,
    porCobrar: 0
  });

  const [chartData, setChartData] = useState([]);
  const [ultimasVentas, setUltimasVentas] = useState([]);
  const [notaRemisionModal, setNotaRemisionModal] = useState(null);

  useEffect(() => {
    dispatch(fetchVentasThunk());
    dispatch(fetchClientesThunk());
  }, [dispatch]);

  useEffect(() => {
    if (ventas.length > 0 && clientes.length > 0) {
      calcularMetricas();
      generarChartData();
      obtenerUltimasVentas();
    }
  }, [ventas, clientes]);

  const calcularMetricas = () => {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    const primerDiaDelMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);

    // Ventas hoy
    const ventasHoy = ventas
      .filter(v => {
        const ventaDate = new Date(v.fecha_venta);
        ventaDate.setHours(0, 0, 0, 0);
        return ventaDate.getTime() === hoy.getTime();
      })
      .reduce((sum, v) => sum + v.monto_final, 0);

    // Ventas este mes
    const ventasMes = ventas
      .filter(v => new Date(v.fecha_venta) >= primerDiaDelMes)
      .reduce((sum, v) => sum + v.monto_final, 0);

    // Clientes con al menos una venta
    const clientesActivos = new Set(ventas.map(v => v.cliente_id)).size;

    // Por cobrar (estado no pagado o pendiente) - usar monto pendiente, no monto final
    const porCobrar = ventas
      .filter(v => v.estado_pago === 'no_pagado' || v.estado_pago === 'pendiente_de_completar')
      .reduce((sum, v) => sum + (v.monto_pendiente ?? v.monto_final), 0);

    setMetrics({
      ventasHoy,
      ventasMes,
      clientesActivos,
      porCobrar
    });
  };

  const generarChartData = () => {
    // Últimos 7 días
    const datos = [];
    const hoy = new Date();

    for (let i = 6; i >= 0; i--) {
      const fecha = new Date(hoy);
      fecha.setDate(fecha.getDate() - i);
      fecha.setHours(0, 0, 0, 0);

      const ventasDelDia = ventas
        .filter(v => {
          const ventaDate = new Date(v.fecha_venta);
          ventaDate.setHours(0, 0, 0, 0);
          return ventaDate.getTime() === fecha.getTime();
        })
        .reduce((sum, v) => sum + v.monto_final, 0);

      datos.push({
        fecha: fecha.toLocaleDateString('es-ES', { weekday: 'short' }),
        monto: ventasDelDia,
        fechaCompleta: fecha.toLocaleDateString()
      });
    }

    setChartData(datos);
  };

  const obtenerUltimasVentas = () => {
    // ✅ FIX: Crear copia del array antes de hacer sort
    // El spread operator [...ventas] crea una copia que SÍ se puede modificar
    const ultimas = [...ventas]
      .sort((a, b) => new Date(b.fecha_venta) - new Date(a.fecha_venta))
      .slice(0, 5)
      .map(venta => ({
        ...venta,
        nombreCliente: clientes.find(c => c.id === venta.cliente_id)?.nombre || 'Desconocido'
      }));

    setUltimasVentas(ultimas);
  };

  const getEstadoBadgeVariant = (estado) => {
    if (estado === 'pagado') return 'success';
    if (estado === 'no_pagado') return 'danger';
    return 'warning';
  };

  const getEstadoLabel = (estado) => {
    if (estado === 'pagado') return 'Pagado';
    if (estado === 'no_pagado') return 'No Pagado';
    return 'Pendiente';
  };

  const loading = ventasLoading || clientesLoading;

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Dashboard</h1>
        <p className="text-slate-400">
          {new Date().toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Métricas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Ventas Hoy</p>
              <p className="text-2xl font-bold text-white mt-1">
                ${metrics.ventasHoy.toFixed(2)}
              </p>
            </div>
            <div className="bg-blue-500/20 p-3 rounded-lg">
              <ShoppingCart className="text-blue-400" size={24} />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Ventas Este Mes</p>
              <p className="text-2xl font-bold text-white mt-1">
                ${metrics.ventasMes.toFixed(2)}
              </p>
            </div>
            <div className="bg-green-500/20 p-3 rounded-lg">
              <TrendingUp className="text-green-400" size={24} />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Clientes Activos</p>
              <p className="text-2xl font-bold text-white mt-1">
                {metrics.clientesActivos}
              </p>
            </div>
            <div className="bg-purple-500/20 p-3 rounded-lg">
              <Users className="text-purple-400" size={24} />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Por Cobrar</p>
              <p className="text-2xl font-bold text-white mt-1">
                ${metrics.porCobrar.toFixed(2)}
              </p>
            </div>
            <div className="bg-orange-500/20 p-3 rounded-lg">
              <DollarSign className="text-orange-400" size={24} />
            </div>
          </div>
        </Card>
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title="Ventas Últimos 7 Días" className="lg:col-span-2">
          {loading ? (
            <div className="text-center py-12">
              <p className="text-slate-400">Cargando datos...</p>
            </div>
          ) : chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="fecha" stroke="#94A3B8" />
                <YAxis stroke="#94A3B8" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1E293B',
                    border: '1px solid #475569',
                    borderRadius: '0.5rem'
                  }}
                  formatter={(value) => `$${value.toFixed(2)}`}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="monto"
                  name="Ventas"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  dot={{ fill: '#3B82F6', r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center py-12">
              <p className="text-slate-400">Sin ventas en los últimos 7 días</p>
            </div>
          )}
        </Card>

        <Card title="Acciones Rápidas">
          <div className="space-y-3">
            <a
              href="/ventas/nueva"
              className="block w-full px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-center font-medium transition-colors"
            >
              ➕ Nueva Venta
            </a>
            <a
              href="/clientes/nuevo"
              className="block w-full px-4 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg text-center font-medium transition-colors"
            >
              ➕ Nuevo Cliente
            </a>
            <a
              href="/pagos"
              className="block w-full px-4 py-3 bg-orange-600 hover:bg-orange-700 text-white rounded-lg text-center font-medium transition-colors"
            >
              💰 Cobros Pendientes
            </a>
            <a
              href="/reportes"
              className="block w-full px-4 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-center font-medium transition-colors"
            >
              📊 Ver Reportes
            </a>
          </div>
        </Card>
      </div>

      {/* Últimas Ventas */}
      <Card title="Últimas Ventas" subtitle="Últimas 5 transacciones">
        {loading ? (
          <div className="text-center py-12">
            <p className="text-slate-400">Cargando...</p>
          </div>
        ) : ultimasVentas.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-slate-400">No hay ventas registradas aún</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-700">
                <tr>
                  <th className="px-4 py-3 text-left text-slate-300">Nota #</th>
                  <th className="px-4 py-3 text-left text-slate-300">Cliente</th>
                  <th className="px-4 py-3 text-left text-slate-300">Fecha</th>
                  <th className="px-4 py-3 text-right text-slate-300">Monto</th>
                  <th className="px-4 py-3 text-center text-slate-300">Estado</th>
                  <th className="px-4 py-3 text-center text-slate-300">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {ultimasVentas.map((venta) => (
                  <tr key={venta.id} className="hover:bg-slate-800/50 transition-colors">
                    <td className="px-4 py-3 text-blue-400 font-semibold">#{venta.numero_nota}</td>
                    <td className="px-4 py-3 text-white">{venta.nombreCliente}</td>
                    <td className="px-4 py-3 text-slate-300">
                      {new Date(venta.fecha_venta).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right text-green-400 font-medium">
                      ${venta.monto_final.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Badge variant={getEstadoBadgeVariant(venta.estado_pago)}>
                        {getEstadoLabel(venta.estado_pago)}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => setNotaRemisionModal(venta)}
                        className="p-2 text-purple-400 hover:bg-purple-500/20 rounded-lg transition-colors"
                        title="Generar nota de remisión"
                      >
                        <FileText size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Modal Generar Nota de Remisión */}
      <GenerarNotaRemisionModal
        isOpen={!!notaRemisionModal}
        onClose={() => setNotaRemisionModal(null)}
        venta={notaRemisionModal}
        cliente={notaRemisionModal ? clientes.find(c => c.id === notaRemisionModal.cliente_id) : null}
        detallesVenta={notaRemisionModal?.detalles || []}
      />
    </div>
  );
}
