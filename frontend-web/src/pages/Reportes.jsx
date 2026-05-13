import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchClientesThunk } from '../redux/thunks/clientesThunks';
import {
  fetchReportePorClienteThunk,
  fetchReportePorPeriodoThunk,
  fetchReporteProductosVendidosThunk,
  fetchReporteTendenciaThunk
} from '../redux/thunks/reportesThunks';
import Card from '../components/Card';
import Input from '../components/Input';
import Badge from '../components/Badge';
import ExportButton from '../components/ExportButton';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { TrendingUp, Package, Calendar, User } from 'lucide-react';

export default function Reportes() {
  const dispatch = useDispatch();
  const { clientes } = useSelector(state => state.clientes);

  const [activeTab, setActiveTab] = useState('cliente');
  const [loading, setLoading] = useState(false);

  // Reporte por cliente
  const [selectedClienteId, setSelectedClienteId] = useState(null);
  const [reporteCliente, setReporteCliente] = useState(null);

  // Reporte por período
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');
  const [reportePeriodo, setReportePeriodo] = useState(null);

  // Productos más vendidos
  const [reporteProductos, setReporteProductos] = useState(null);

  // Tendencia
  const [periodo, setPeriodo] = useState('30');
  const [reporteTendencia, setReporteTendencia] = useState(null);

  useEffect(() => {
    dispatch(fetchClientesThunk());
  }, [dispatch]);

  // Cargar reporte por cliente
  const loadReporteCliente = async () => {
    if (!selectedClienteId) return;
    setLoading(true);
    const data = await dispatch(fetchReportePorClienteThunk(selectedClienteId));
    setReporteCliente(data);
    setLoading(false);
  };

  // Cargar reporte por período
  const loadReportePeriodo = async () => {
    if (!desde || !hasta) return;
    setLoading(true);
    const data = await dispatch(fetchReportePorPeriodoThunk(desde, hasta));
    setReportePeriodo(data);
    setLoading(false);
  };

  // Cargar productos vendidos
  const loadReporteProductos = async () => {
    setLoading(true);
    const data = await dispatch(fetchReporteProductosVendidosThunk());
    setReporteProductos(data);
    setLoading(false);
  };

  // Cargar tendencia
  const loadReporteTendencia = async () => {
    setLoading(true);
    const data = await dispatch(fetchReporteTendenciaThunk(periodo));
    setReporteTendencia(data);
    setLoading(false);
  };

  const COLORES = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-white">Reportes y Análisis</h1>
          <p className="text-slate-400 mt-1">Visualiza análisis detallados de tus ventas</p>
        </div>
        <ExportButton
          tipo="reportes"
          datos={{
            clientesConSaldo: [],
            productosVendidos: [],
            totalVendido: 0,
            totalPagado: 0,
            totalPendiente: 0,
            totalClientes: 0,
            totalTransacciones: 0
          }}
          nombreArchivo="Reportes"
        />
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-700">
        {[
          { id: 'cliente', label: 'Por Cliente', icon: User },
          { id: 'periodo', label: 'Por Período', icon: Calendar },
          { id: 'productos', label: 'Productos', icon: Package },
          { id: 'tendencia', label: 'Tendencia', icon: TrendingUp }
        ].map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 font-medium transition-colors ${activeTab === tab.id
                  ? 'text-blue-400 border-b-2 border-blue-400'
                  : 'text-slate-400 hover:text-slate-200'
                }`}
            >
              <Icon size={18} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* REPORTE POR CLIENTE */}
      {activeTab === 'cliente' && (
        <Card title="Reporte por Cliente">
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-200 mb-2">
                  Selecciona un Cliente
                </label>
                <select
                  value={selectedClienteId || ''}
                  onChange={(e) => setSelectedClienteId(e.target.value ? parseInt(e.target.value) : null)}
                  className="w-full px-4 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="">-- Selecciona un cliente --</option>
                  {clientes.map(c => (
                    <option key={c.id} value={c.id}>{c.nombre}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-end">
                <button
                  onClick={loadReporteCliente}
                  disabled={!selectedClienteId || loading}
                  className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:text-slate-400 text-white rounded-lg font-medium transition-colors"
                >
                  {loading ? 'Cargando...' : 'Generar Reporte'}
                </button>
              </div>
            </div>

            {reporteCliente && (
              <div className="space-y-6">
                {/* Métricas */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-slate-900/50 rounded-lg p-4">
                    <p className="text-slate-400 text-sm mb-1">Total Compras</p>
                    <p className="text-2xl font-bold text-blue-400">
                      {reporteCliente.estadisticas?.total_compras || 0}
                    </p>
                  </div>
                  <div className="bg-slate-900/50 rounded-lg p-4">
                    <p className="text-slate-400 text-sm mb-1">Monto Total Gastado</p>
                    <p className="text-2xl font-bold text-green-400">
                      ${(reporteCliente.estadisticas?.total_gastado || 0).toFixed(2)}
                    </p>
                  </div>
                  <div className="bg-slate-900/50 rounded-lg p-4">
                    <p className="text-slate-400 text-sm mb-1">Promedio por Compra</p>
                    <p className="text-2xl font-bold text-purple-400">
                      ${(reporteCliente.estadisticas?.promedio_por_compra || 0).toFixed(2)}
                    </p>
                  </div>
                </div>

                {/* Tabla de últimas compras */}
                {reporteCliente.ultimas_compras && reporteCliente.ultimas_compras.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-4">Últimas Compras</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead className="border-b border-slate-700">
                          <tr>
                            <th className="px-4 py-3 text-left text-slate-300">Nota</th>
                            <th className="px-4 py-3 text-left text-slate-300">Fecha</th>
                            <th className="px-4 py-3 text-right text-slate-300">Monto</th>
                            <th className="px-4 py-3 text-center text-slate-300">Estado</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-700">
                          {reporteCliente.ultimas_compras.map((compra, i) => (
                            <tr key={i}>
                              <td className="px-4 py-3 text-blue-400">#{compra.numero_nota}</td>
                              <td className="px-4 py-3 text-slate-300">
                                {new Date(compra.fecha_venta).toLocaleDateString()}
                              </td>
                              <td className="px-4 py-3 text-right text-green-400 font-medium">
                                ${compra.monto_final.toFixed(2)}
                              </td>
                              <td className="px-4 py-3 text-center">
                                <Badge variant={
                                  compra.estado_pago === 'pagado' ? 'success' :
                                    compra.estado_pago === 'no_pagado' ? 'danger' :
                                      'warning'
                                }>
                                  {compra.estado_pago === 'pagado' ? 'Pagado' :
                                    compra.estado_pago === 'no_pagado' ? 'No Pagado' :
                                      'Pendiente'}
                                </Badge>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </Card>
      )}

      {/* REPORTE POR PERÍODO */}
      {activeTab === 'periodo' && (
        <Card title="Reporte por Período">
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input
                label="Desde"
                type="date"
                value={desde}
                onChange={(e) => setDesde(e.target.value)}
              />
              <Input
                label="Hasta"
                type="date"
                value={hasta}
                onChange={(e) => setHasta(e.target.value)}
              />
              <div className="flex items-end">
                <button
                  onClick={loadReportePeriodo}
                  disabled={!desde || !hasta || loading}
                  className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:text-slate-400 text-white rounded-lg font-medium transition-colors"
                >
                  {loading ? 'Cargando...' : 'Generar Reporte'}
                </button>
              </div>
            </div>

            {reportePeriodo && (
              <div className="space-y-6">
                {/* Métricas */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-slate-900/50 rounded-lg p-4">
                    <p className="text-slate-400 text-sm mb-1">Total Ventas</p>
                    <p className="text-2xl font-bold text-blue-400">
                      ${(reportePeriodo.estadisticas?.total_ventas || 0).toFixed(2)}
                    </p>
                  </div>
                  <div className="bg-slate-900/50 rounded-lg p-4">
                    <p className="text-slate-400 text-sm mb-1">Cantidad Notas</p>
                    <p className="text-2xl font-bold text-purple-400">
                      {reportePeriodo.estadisticas?.cantidad_transacciones || 0}
                    </p>
                  </div>
                  <div className="bg-slate-900/50 rounded-lg p-4">
                    <p className="text-slate-400 text-sm mb-1">Promedio Diario</p>
                    <p className="text-2xl font-bold text-green-400">
                      ${(reportePeriodo.estadisticas?.promedio_diario || 0).toFixed(2)}
                    </p>
                  </div>
                  <div className="bg-slate-900/50 rounded-lg p-4">
                    <p className="text-slate-400 text-sm mb-1">Promedio por Nota</p>
                    <p className="text-2xl font-bold text-yellow-400">
                      ${reportePeriodo.estadisticas?.cantidad_transacciones > 0
                        ? (reportePeriodo.estadisticas.total_ventas / reportePeriodo.estadisticas.cantidad_transacciones).toFixed(2)
                        : '0.00'}
                    </p>
                  </div>
                </div>

                {/* Gráfico de ventas por día */}
                {reportePeriodo.ventas_por_dia && reportePeriodo.ventas_por_dia.length > 0 && (
                  <div className="bg-slate-900/50 rounded-lg p-4">
                    <h3 className="text-lg font-semibold text-white mb-4">Ventas por Día</h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={reportePeriodo.ventas_por_dia.map(d => ({ ...d, fecha: new Date(d.fecha_venta).toLocaleDateString(), monto: d.total }))}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                        <XAxis dataKey="fecha" stroke="#94a3b8" />
                        <YAxis stroke="#94a3b8" />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }}
                          labelStyle={{ color: '#e2e8f0' }}
                          formatter={(value) => `$${value.toFixed(2)}`}
                        />
                        <Line type="monotone" dataKey="monto" stroke="#3B82F6" strokeWidth={2} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            )}
          </div>
        </Card>
      )}

      {/* PRODUCTOS MÁS VENDIDOS */}
      {activeTab === 'productos' && (
        <Card title="Productos Más Vendidos">
          <div className="space-y-6">
            <button
              onClick={loadReporteProductos}
              disabled={loading}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:text-slate-400 text-white rounded-lg font-medium transition-colors"
            >
              {loading ? 'Cargando...' : 'Cargar Reporte'}
            </button>

            {reporteProductos && (
              <div className="space-y-6">
                {/* Tabla de productos */}
                {reporteProductos.productos && reporteProductos.productos.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-4">Detalle de Productos</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead className="border-b border-slate-700">
                          <tr>
                            <th className="px-4 py-3 text-left text-slate-300">Tipo de Hilo</th>
                            <th className="px-4 py-3 text-right text-slate-300">Cantidad Vendida</th>
                            <th className="px-4 py-3 text-right text-slate-300">Monto Total</th>
                            <th className="px-4 py-3 text-center text-slate-300">% del Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-700">
                          {reporteProductos.productos.map((prod, i) => (
                            <tr key={i}>
                              <td className="px-4 py-3 text-white font-medium">{prod.tipo_hilo}</td>
                              <td className="px-4 py-3 text-right text-slate-300">
                                {Number(prod.cantidad_vendida || 0).toFixed(2)}
                              </td>
                              <td className="px-4 py-3 text-right text-green-400 font-medium">
                                ${prod.monto_total.toFixed(2)}
                              </td>
                              <td className="px-4 py-3 text-center text-blue-400">
                                {prod.porcentaje}%
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Gráfico de pastel */}
                {reporteProductos.productos && reporteProductos.productos.length > 0 && (
                  <div className="bg-slate-900/50 rounded-lg p-4">
                    <h3 className="text-lg font-semibold text-white mb-4">Distribución de Ventas</h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={reporteProductos.productos}
                          dataKey="monto_total"
                          nameKey="tipo_hilo"
                          cx="50%"
                          cy="50%"
                          outerRadius={100}
                          label
                        >
                          {reporteProductos.productos.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORES[index % COLORES.length]} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }}
                          labelStyle={{ color: '#e2e8f0' }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            )}
          </div>
        </Card>
      )}

      {/* TENDENCIA */}
      {activeTab === 'tendencia' && (
        <Card title="Análisis de Tendencia">
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-200 mb-2">
                  Período
                </label>
                <select
                  value={periodo}
                  onChange={(e) => setPeriodo(e.target.value)}
                  className="w-full px-4 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="7">Últimos 7 días</option>
                  <option value="30">Últimos 30 días</option>
                  <option value="90">Últimos 90 días</option>
                </select>
              </div>
              <div className="flex items-end">
                <button
                  onClick={loadReporteTendencia}
                  disabled={loading}
                  className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:text-slate-400 text-white rounded-lg font-medium transition-colors"
                >
                  {loading ? 'Cargando...' : 'Generar Reporte'}
                </button>
              </div>
            </div>

            {reporteTendencia && (
              <div className="space-y-6">
                {/* Calcular métricas */}
                {(() => {
                  const totalPeriodo = reporteTendencia.datos?.reduce((sum, d) => sum + (d.total || 0), 0) || 0;
                  const maxDiario = reporteTendencia.datos?.length > 0
                    ? Math.max(...reporteTendencia.datos.map(d => d.total || 0))
                    : 0;
                  const promedioDiario = parseFloat(reporteTendencia.promedio) || 0;

                  return (
                    <>
                      {/* Métricas */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-slate-900/50 rounded-lg p-4">
                          <p className="text-slate-400 text-sm mb-1">Total Período</p>
                          <p className="text-2xl font-bold text-blue-400">
                            ${totalPeriodo.toFixed(2)}
                          </p>
                        </div>
                        <div className="bg-slate-900/50 rounded-lg p-4">
                          <p className="text-slate-400 text-sm mb-1">Promedio Diario</p>
                          <p className="text-2xl font-bold text-green-400">
                            ${promedioDiario.toFixed(2)}
                          </p>
                        </div>
                        <div className="bg-slate-900/50 rounded-lg p-4">
                          <p className="text-slate-400 text-sm mb-1">Máximo Diario</p>
                          <p className="text-2xl font-bold text-purple-400">
                            ${maxDiario.toFixed(2)}
                          </p>
                        </div>
                      </div>

                      {/* Gráfico de tendencia */}
                      {reporteTendencia.datos && reporteTendencia.datos.length > 0 && (
                        <div className="bg-slate-900/50 rounded-lg p-4">
                          <h3 className="text-lg font-semibold text-white mb-4">Tendencia de Ventas</h3>
                          <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={reporteTendencia.datos.map(d => ({
                              ...d,
                              fecha: new Date(d.fecha).toLocaleDateString(),
                              promedio: promedioDiario
                            }))}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
                              <XAxis dataKey="fecha" stroke="#94a3b8" />
                              <YAxis stroke="#94a3b8" />
                              <Tooltip
                                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }}
                                labelStyle={{ color: '#e2e8f0' }}
                                formatter={(value) => `$${value.toFixed(2)}`}
                              />
                              <Legend />
                              <Line type="monotone" dataKey="total" stroke="#3B82F6" strokeWidth={2} name="Ventas" />
                              <Line type="monotone" dataKey="promedio" stroke="#10B981" strokeWidth={2} strokeDasharray="5 5" name="Promedio" />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
