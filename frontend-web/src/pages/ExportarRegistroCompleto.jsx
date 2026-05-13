import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchVentasThunk } from '../redux/thunks/ventasThunks';
import { fetchClientesThunk } from '../redux/thunks/clientesThunks';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import { Download, Eye, HardDrive } from 'lucide-react';
import { exportarRegistroVentasCompleto } from '../utils/excelExport';
import moment from 'moment';

export default function ExportarRegistroCompleto() {
  const dispatch = useDispatch();
  const { ventas, loading: ventasLoading } = useSelector(state => state.ventas);
  const { clientes } = useSelector(state => state.clientes);

  const [desde, setDesde] = useState(moment().startOf('month').format('YYYY-MM-DD'));
  const [hasta, setHasta] = useState(moment().format('YYYY-MM-DD'));
  const [ventasFiltradas, setVentasFiltradas] = useState([]);
  const [estadisticas, setEstadisticas] = useState({
    totalNotas: 0,
    totalVendido: 0,
    totalDescuentos: 0,
    totalFinal: 0,
    cantClientes: 0,
    pagadas: 0,
    noPagadas: 0
  });

  useEffect(() => {
    dispatch(fetchVentasThunk());
    dispatch(fetchClientesThunk());
  }, [dispatch]);

  useEffect(() => {
    filtrarYCalcular();
  }, [ventas, desde, hasta]);

  const filtrarYCalcular = () => {
    const filtered = ventas.filter(v => {
      const fechaVenta = moment(v.fecha_venta).format('YYYY-MM-DD');
      return fechaVenta >= desde && fechaVenta <= hasta;
    }).sort((a, b) => new Date(a.fecha_venta) - new Date(b.fecha_venta));

    setVentasFiltradas(filtered);

    // Calcular estadísticas
    const totalNotas = filtered.length;
    const totalVendido = filtered.reduce((sum, v) => sum + (v.monto_total || 0), 0);
    const totalDescuentos = filtered.reduce((sum, v) => sum + (v.descuento_total || 0), 0);
    const totalFinal = filtered.reduce((sum, v) => sum + (v.monto_final || 0), 0);
    const cantClientes = new Set(filtered.map(v => v.cliente_id)).size;
    const pagadas = filtered.filter(v => v.estado_pago === 'pagado').length;
    const noPagadas = filtered.filter(v => v.estado_pago !== 'pagado').length;

    setEstadisticas({
      totalNotas,
      totalVendido,
      totalDescuentos,
      totalFinal,
      cantClientes,
      pagadas,
      noPagadas
    });
  };

  const handleDescargarExcel = () => {
    if (ventasFiltradas.length === 0) {
      alert('No hay datos para exportar en el rango de fechas seleccionado');
      return;
    }

    try {
      exportarRegistroVentasCompleto(ventas, clientes, desde, hasta);
      alert('Excel descargado exitosamente');
    } catch (error) {
      console.error('Error descargando Excel:', error);
      alert('Error al descargar el Excel');
    }
  };

  const getClienteNombre = (clienteId) => {
    return clientes.find(c => c.id === clienteId)?.nombre || 'Desconocido';
  };

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div>
        <h1 className="text-3xl font-bold text-white">Exportar Registro Completo de Ventas</h1>
        <p className="text-slate-400 mt-1">Genera UN ÚNICO Excel con todos los datos de tu registro de ventas</p>
      </div>

      {/* Selector de fechas */}
      <Card title="Selecciona el Rango de Fechas">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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

      {/* Estadísticas */}
      {ventasFiltradas.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Card>
            <div className="text-center">
              <p className="text-slate-400 text-sm mb-2">Total de Notas</p>
              <p className="text-3xl font-bold text-blue-400">{estadisticas.totalNotas}</p>
            </div>
          </Card>

          <Card>
            <div className="text-center">
              <p className="text-slate-400 text-sm mb-2">Total Vendido</p>
              <p className="text-3xl font-bold text-green-400">${estadisticas.totalVendido.toFixed(2)}</p>
            </div>
          </Card>

          <Card>
            <div className="text-center">
              <p className="text-slate-400 text-sm mb-2">Total Final</p>
              <p className="text-3xl font-bold text-purple-400">${estadisticas.totalFinal.toFixed(2)}</p>
            </div>
          </Card>

          <Card>
            <div className="text-center">
              <p className="text-slate-400 text-sm mb-2">Clientes Únicos</p>
              <p className="text-3xl font-bold text-yellow-400">{estadisticas.cantClientes}</p>
            </div>
          </Card>

          <Card>
            <div className="text-center">
              <p className="text-slate-400 text-sm mb-2">Pagadas</p>
              <p className="text-3xl font-bold text-green-500">{estadisticas.pagadas}</p>
            </div>
          </Card>

          <Card>
            <div className="text-center">
              <p className="text-slate-400 text-sm mb-2">No Pagadas</p>
              <p className="text-3xl font-bold text-red-400">{estadisticas.noPagadas}</p>
            </div>
          </Card>
        </div>
      )}

      {/* Preview de datos */}
      {ventasFiltradas.length > 0 && (
        <Card title={`Preview - ${ventasFiltradas.length} registros encontrados`} noPadding>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-900/50 border-b border-slate-700">
                <tr>
                  <th className="px-4 py-3 text-left text-slate-300">Fecha</th>
                  <th className="px-4 py-3 text-left text-slate-300">Nota #</th>
                  <th className="px-4 py-3 text-left text-slate-300">Cliente</th>
                  <th className="px-4 py-3 text-left text-slate-300">Depósito</th>
                  <th className="px-4 py-3 text-left text-slate-300">Estado</th>
                  <th className="px-4 py-3 text-right text-slate-300">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {ventasFiltradas.slice(0, 10).map((venta) => (
                  <tr key={venta.id} className="hover:bg-slate-800/50">
                    <td className="px-4 py-2 text-slate-300">
                      {moment(venta.fecha_venta).format('DD/MM/YYYY')}
                    </td>
                    <td className="px-4 py-2 text-blue-400 font-semibold">
                      #{venta.numero_nota}
                    </td>
                    <td className="px-4 py-2 text-white">
                      {getClienteNombre(venta.cliente_id)}
                    </td>
                    <td className="px-4 py-2">
                      <span className={`px-2 py-1 rounded text-xs ${
                        venta.metodo_pago === 'deposito'
                          ? 'bg-purple-500/20 text-purple-300'
                          : 'bg-green-500/20 text-green-300'
                      }`}>
                        {venta.metodo_pago === 'deposito' ? 'Depósito' : 'Efectivo'}
                      </span>
                    </td>
                    <td className="px-4 py-2">
                      <span className={`px-2 py-1 rounded text-xs ${
                        venta.estado_pago === 'pagado'
                          ? 'bg-green-500/20 text-green-300'
                          : 'bg-red-500/20 text-red-300'
                      }`}>
                        {venta.estado_pago === 'pagado' ? 'Pagado' : 'No Pagado'}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-right text-green-400 font-medium">
                      ${venta.monto_final.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {ventasFiltradas.length > 10 && (
              <div className="px-6 py-4 bg-slate-900/50 border-t border-slate-700 text-slate-400 text-sm">
                Mostrando 10 de {ventasFiltradas.length} registros
              </div>
            )}
          </div>
        </Card>
      )}

      {/* Botón de descarga */}
      {ventasFiltradas.length > 0 && (
        <Card className="bg-gradient-to-r from-blue-900/30 to-purple-900/30 border border-blue-700/50">
          <div className="text-center space-y-4">
            <div className="inline-block p-4 bg-blue-500/20 rounded-lg">
              <Download size={40} className="text-blue-400" />
            </div>
            <h3 className="text-2xl font-bold text-white">Listo para descargar</h3>
            <p className="text-slate-300 max-w-lg mx-auto">
              Tu Excel con todos los datos de ventas del rango seleccionado está listo para descargar.
              Contiene {ventasFiltradas.length} notas con todas las columnas especificadas.
            </p>
            <Button
              onClick={handleDescargarExcel}
              variant="primary"
              size="lg"
              className="w-full md:w-auto"
              disabled={ventasLoading}
            >
              <Download size={20} className="inline mr-2" />
              Descargar Excel Ahora
            </Button>
          </div>
        </Card>
      )}

      {ventasFiltradas.length === 0 && !ventasLoading && (
        <Card className="text-center py-12">
          <Eye size={40} className="mx-auto text-slate-500 mb-4" />
          <p className="text-slate-400">
            No hay ventas en el rango de fechas seleccionado.
            <br />
            Ajusta las fechas para ver los datos disponibles.
          </p>
        </Card>
      )}

      {ventasLoading && (
        <Card className="text-center py-12">
          <p className="text-slate-400">Cargando datos...</p>
        </Card>
      )}

      {/* Información */}
      <Card title="ℹ️ Información">
        <div className="space-y-3 text-slate-300 text-sm">
          <p>
            <strong>✓ Columnas incluidas:</strong> Fecha, Num. De nota y comprador, Domicilio y teléfono,
            Piñas vendidas, Depósito/Efectivo, Pagada/No pagada, Precio, Cantidad, Comentario, P.V. por semana
          </p>
          <p>
            <strong>✓ Formato profesional:</strong> Encabezados formateados con colores, bordes y alineación óptima
          </p>
          <p>
            <strong>✓ Un solo archivo:</strong> Todos los datos en una única hoja de Excel, listos para usar
          </p>
          <p>
            <strong>✓ Rango flexible:</strong> Selecciona cualquier rango de fechas para filtrar los datos
          </p>
        </div>
      </Card>
    </div>
  );
}
