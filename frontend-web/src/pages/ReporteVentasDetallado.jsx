import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchVentasThunk } from '../redux/thunks/ventasThunks';
import { fetchClientesThunk } from '../redux/thunks/clientesThunks';
import Card from '../components/Card';
import Input from '../components/Input';
import Badge from '../components/Badge';
import { exportarReporteVentasDetallado } from '../utils/excelExport';
import { Download, BarChart3, Users, ShoppingCart, DollarSign } from 'lucide-react';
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
import moment from 'moment';

export default function ReporteVentasDetallado() {
  const dispatch = useDispatch();
  const { ventas, loading } = useSelector(state => state.ventas);
  const { clientes } = useSelector(state => state.clientes);

  const [desde, setDesde] = useState(moment().startOf('month').format('YYYY-MM-DD'));
  const [hasta, setHasta] = useState(moment().format('YYYY-MM-DD'));
  const [ventasFiltradas, setVentasFiltradas] = useState([]);
  const [metricas, setMetricas] = useState({
    totalVendido: 0,
    totalDescuentos: 0,
    totalFinal: 0,
    cantTransacciones: 0,
    cantClientes: 0
  });

  useEffect(() => {
    dispatch(fetchVentasThunk());
    dispatch(fetchClientesThunk());
  }, [dispatch]);

  useEffect(() => {
    filtrarYCalcular();
  }, [ventas, desde, hasta]);

  const filtrarYCalcular = () => {
    const fechaDesde = moment(desde).startOf('day');
    const fechaHasta = moment(hasta).endOf('day');

    const filtradas = ventas
      .filter(v => {
        const fechaVenta = moment(v.fecha_venta);
        return fechaVenta.isBetween(fechaDesde, fechaHasta, null, '[]');
      })
      .map(v => ({
        ...v,
        cliente_nombre: clientes.find(c => c.id === v.cliente_id)?.nombre || 'Desconocido'
      }));

    setVentasFiltradas(filtradas);

    const totalVendido = filtradas.reduce((sum, v) => sum + (v.monto_total || 0), 0);
    const totalDescuentos = filtradas.reduce((sum, v) => sum + (v.descuento_aplicado || 0), 0);
    const totalFinal = filtradas.reduce((sum, v) => sum + (v.monto_final || 0), 0);
    const cantClientes = new Set(filtradas.map(v => v.cliente_id)).size;

    setMetricas({
      totalVendido,
      totalDescuentos,
      totalFinal,
      cantTransacciones: filtradas.length,
      cantClientes
    });
  };

  const handleExportarExcel = () => {
    try {
      exportarReporteVentasDetallado(ventasFiltradas, desde, hasta, 'Reporte_Ventas');
    } catch (error) {
      console.error('Error al exportar:', error);
      alert('Error al descargar el reporte');
    }
  };

  // Datos para gráfico de ventas por día
  const ventasPorDia = {};
  ventasFiltradas.forEach(v => {
    const fecha = moment(v.fecha_venta).format('YYYY-MM-DD');
    if (!ventasPorDia[fecha]) {
      ventasPorDia[fecha] = { fecha, total: 0, cantidad: 0 };
    }
    ventasPorDia[fecha].total += v.monto_final || 0;
    ventasPorDia[fecha].cantidad += 1;
  });
  const chartVentasDia = Object.values(ventasPorDia)
    .sort((a, b) => new Date(a.fecha) - new Date(b.fecha))
    .map(d => ({
      ...d,
      fecha: moment(d.fecha).format('DD/MM')
    }));

  // Datos para gráfico de distribución por tipo de hilo (iterar detalles, no notas)
  const tiposHilo = {};
  ventasFiltradas.forEach(v => {
    (v.detalles || []).forEach(d => {
      const tipo = d.tipo_hilo || 'Sin tipo';
      if (!tiposHilo[tipo]) {
        tiposHilo[tipo] = { name: tipo, value: 0 };
      }
      tiposHilo[tipo].value += d.subtotal || 0;
    });
  });
  const chartTiposHilo = Object.values(tiposHilo);

  // Datos para top clientes
  const clientesTop = {};
  ventasFiltradas.forEach(v => {
    if (!clientesTop[v.cliente_id]) {
      clientesTop[v.cliente_id] = {
        nombre: v.cliente_nombre,
        total: 0,
        cantidad: 0
      };
    }
    clientesTop[v.cliente_id].total += v.monto_final || 0;
    clientesTop[v.cliente_id].cantidad += 1;
  });
  const chartTopClientes = Object.values(clientesTop)
    .sort((a, b) => b.total - a.total)
    .slice(0, 5)
    .map(c => ({
      nombre: c.nombre,
      total: c.total,
      cantidad: c.cantidad
    }));

  const COLORES = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-white">Reporte de Ventas Detallado</h1>
          <p className="text-slate-400 mt-1">Análisis completo con exportación a Excel profesional</p>
        </div>
        <button
          onClick={handleExportarExcel}
          disabled={ventasFiltradas.length === 0}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-slate-700 disabled:text-slate-400 text-white rounded-lg transition-colors font-medium"
        >
          <Download size={18} />
          Descargar Excel
        </button>
      </div>

      {/* Selector de Fechas */}
      <Card title="Período de Reporte">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
        </div>
      </Card>

      {/* Métricas */}
      {loading ? (
        <div className="text-center py-12">
          <p className="text-slate-400">Cargando datos...</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <Card>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">Total Vendido</p>
                  <p className="text-2xl font-bold text-blue-400 mt-1">
                    ${metricas.totalVendido.toFixed(2)}
                  </p>
                </div>
                <div className="bg-blue-500/20 p-3 rounded-lg">
                  <DollarSign className="text-blue-400" size={24} />
                </div>
              </div>
            </Card>

            <Card>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">Descuentos</p>
                  <p className="text-2xl font-bold text-yellow-400 mt-1">
                    ${metricas.totalDescuentos.toFixed(2)}
                  </p>
                </div>
                <div className="bg-yellow-500/20 p-3 rounded-lg">
                  <ShoppingCart className="text-yellow-400" size={24} />
                </div>
              </div>
            </Card>

            <Card>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">Total Final</p>
                  <p className="text-2xl font-bold text-green-400 mt-1">
                    ${metricas.totalFinal.toFixed(2)}
                  </p>
                </div>
                <div className="bg-green-500/20 p-3 rounded-lg">
                  <BarChart3 className="text-green-400" size={24} />
                </div>
              </div>
            </Card>

            <Card>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">Transacciones</p>
                  <p className="text-2xl font-bold text-purple-400 mt-1">
                    {metricas.cantTransacciones}
                  </p>
                </div>
                <div className="bg-purple-500/20 p-3 rounded-lg">
                  <ShoppingCart className="text-purple-400" size={24} />
                </div>
              </div>
            </Card>

            <Card>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-400 text-sm">Clientes Únicos</p>
                  <p className="text-2xl font-bold text-orange-400 mt-1">
                    {metricas.cantClientes}
                  </p>
                </div>
                <div className="bg-orange-500/20 p-3 rounded-lg">
                  <Users className="text-orange-400" size={24} />
                </div>
              </div>
            </Card>
          </div>

          {/* Gráficos */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Gráfico Ventas por Día */}
            <Card title="Ventas por Día" noPadding={false}>
              {chartVentasDia.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={chartVentasDia}>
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
                      dataKey="total"
                      name="Monto"
                      stroke="#3B82F6"
                      strokeWidth={2}
                      dot={{ fill: '#3B82F6', r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center py-12">
                  <p className="text-slate-400">Sin datos para el período seleccionado</p>
                </div>
              )}
            </Card>

            {/* Gráfico Distribución por Tipo */}
            <Card title="Distribución por Tipo de Hilo" noPadding={false}>
              {chartTiposHilo.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={chartTiposHilo}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: $${value.toFixed(0)}`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {chartTiposHilo.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORES[index % COLORES.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => `$${value.toFixed(2)}`} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center py-12">
                  <p className="text-slate-400">Sin datos</p>
                </div>
              )}
            </Card>

            {/* Top Clientes */}
            <Card title="Top 5 Clientes" className="lg:col-span-2">
              {chartTopClientes.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={chartTopClientes}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="nombre" stroke="#94A3B8" angle={-45} textAnchor="end" height={100} />
                    <YAxis stroke="#94A3B8" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1E293B',
                        border: '1px solid #475569',
                        borderRadius: '0.5rem'
                      }}
                      formatter={(value) => `$${value.toFixed(2)}`}
                    />
                    <Bar dataKey="total" fill="#10B981" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center py-12">
                  <p className="text-slate-400">Sin datos</p>
                </div>
              )}
            </Card>
          </div>

          {/* Tabla Detalle */}
          <Card title={`Detalle de Ventas (${ventasFiltradas.length} ventas, ${ventasFiltradas.flatMap(v => v.detalles || []).length} líneas)`} noPadding>
            {ventasFiltradas.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-slate-400">No hay ventas en el período seleccionado</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b border-slate-700 bg-slate-900/50">
                    <tr>
                      <th className="px-6 py-3 text-left text-slate-300 font-medium">Nota #</th>
                      <th className="px-6 py-3 text-left text-slate-300 font-medium">Fecha</th>
                      <th className="px-6 py-3 text-left text-slate-300 font-medium">Cliente</th>
                      <th className="px-6 py-3 text-left text-slate-300 font-medium">Tipo Hilo</th>
                      <th className="px-6 py-3 text-center text-slate-300 font-medium">Cantidad</th>
                      <th className="px-6 py-3 text-right text-slate-300 font-medium">Precio Unit.</th>
                      <th className="px-6 py-3 text-right text-slate-300 font-medium">Subtotal</th>
                      <th className="px-6 py-3 text-right text-slate-300 font-medium">Descuento</th>
                      <th className="px-6 py-3 text-right text-slate-300 font-medium">Total</th>
                      <th className="px-6 py-3 text-center text-slate-300 font-medium">Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700">
                    {ventasFiltradas.flatMap(venta =>
                      (venta.detalles || []).map((detalle, idx) => (
                        <tr key={`${venta.id}-${idx}`} className="hover:bg-slate-800/50 transition-colors">
                          <td className="px-6 py-3 text-blue-400 font-semibold">#{venta.numero_nota}</td>
                          <td className="px-6 py-3 text-slate-300">
                            {moment(venta.fecha_venta).format('DD/MM/YYYY')}
                          </td>
                          <td className="px-6 py-3 text-white">{venta.cliente_nombre}</td>
                          <td className="px-6 py-3 text-slate-300">{detalle.tipo_hilo || 'N/A'}</td>
                          <td className="px-6 py-3 text-center text-slate-300">{detalle.cantidad || 0}</td>
                          <td className="px-6 py-3 text-right text-slate-300">
                            ${parseFloat(detalle.precio_unitario || 0).toFixed(2)}
                          </td>
                          <td className="px-6 py-3 text-right text-slate-300">
                            ${parseFloat(detalle.subtotal || 0).toFixed(2)}
                          </td>
                          <td className="px-6 py-3 text-right text-yellow-400">
                            ${parseFloat(venta.descuento_aplicado || 0).toFixed(2)}
                          </td>
                          <td className="px-6 py-3 text-right font-medium text-green-400">
                            ${parseFloat(venta.monto_final || 0).toFixed(2)}
                          </td>
                          <td className="px-6 py-3 text-center">
                            <Badge
                              variant={
                                venta.estado_pago === 'pagado'
                                  ? 'success'
                                  : venta.estado_pago === 'no_pagado'
                                  ? 'danger'
                                  : 'warning'
                              }
                            >
                              {venta.estado_pago === 'pagado'
                                ? 'Pagado'
                                : venta.estado_pago === 'no_pagado'
                                ? 'No Pagado'
                                : 'Pendiente'}
                            </Badge>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                  {/* Fila de Totales */}
                  <tfoot className="border-t-2 border-slate-700 bg-slate-900/80">
                    <tr>
                      <td colSpan="6" className="px-6 py-4 text-right font-bold text-white">
                        TOTALES:
                      </td>
                      <td className="px-6 py-4 text-right font-bold text-white">
                        ${metricas.totalVendido.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-right font-bold text-yellow-400">
                        ${metricas.totalDescuentos.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-right font-bold text-green-400">
                        ${metricas.totalFinal.toFixed(2)}
                      </td>
                      <td></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
