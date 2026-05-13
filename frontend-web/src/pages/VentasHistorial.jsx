import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchVentasThunk, deleteVentaThunk, fetchVentaByIdThunk } from '../redux/thunks/ventasThunks';
import { fetchClientesThunk } from '../redux/thunks/clientesThunks';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import Badge from '../components/Badge';
import Modal from '../components/Modal';
import ExportButton from '../components/ExportButton';
import GenerarNotaRemisionModal from '../components/GenerarNotaRemisionModal';
import { Edit2, Trash2, Eye, Download, FileText, Plus } from 'lucide-react';
import { TIPOS_HILO } from '../utils/constants';

export default function VentasHistorial() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { ventas, loading } = useSelector(state => state.ventas);
  const { clientes } = useSelector(state => state.clientes);

  const [filtros, setFiltros] = useState({
    clienteId: '',
    estadoPago: '',
    desde: '',
    hasta: '',
    busqueda: ''
  });
  const [detalleModal, setDetalleModal] = useState(null);
  const [deleteModal, setDeleteModal] = useState(null);
  const [notaRemisionModal, setNotaRemisionModal] = useState(null);
  const [page, setPage] = useState(0);
  const pageSize = 10;

  useEffect(() => {
    dispatch(fetchClientesThunk());
    dispatch(fetchVentasThunk());
  }, [dispatch]);

  const handleFiltroChange = (key, value) => {
    setFiltros(prev => ({ ...prev, [key]: value }));
    setPage(0);
  };

  const ventasFiltradas = ventas.filter(v => {
    if (filtros.clienteId && v.cliente_id !== parseInt(filtros.clienteId)) return false;
    if (filtros.estadoPago && v.estado_pago !== filtros.estadoPago) return false;
    if (filtros.desde && new Date(v.fecha_venta) < new Date(filtros.desde)) return false;
    if (filtros.hasta && new Date(v.fecha_venta) > new Date(filtros.hasta)) return false;
    if (filtros.busqueda && !v.numero_nota.toString().includes(filtros.busqueda)) return false;
    return true;
  });

  const ventasPaginadas = ventasFiltradas.slice(page * pageSize, (page + 1) * pageSize);
  const totalPages = Math.ceil(ventasFiltradas.length / pageSize);

  const handleDelete = async (id, numeroNota) => {
    const success = await dispatch(deleteVentaThunk(id, numeroNota));
    if (success) {
      setDeleteModal(null);
      dispatch(fetchVentasThunk());
    }
  };

  const getClienteNombre = (clienteId) => {
    return clientes.find(c => c.id === clienteId)?.nombre || 'Desconocido';
  };

  const getEstadoBadge = (estado) => {
    const variants = {
      'pagado': 'success',
      'no_pagado': 'danger',
      'pendiente_de_completar': 'warning'
    };
    const labels = {
      'pagado': 'Pagado',
      'no_pagado': 'No Pagado',
      'pendiente_de_completar': 'Pendiente'
    };
    return <Badge variant={variants[estado] || 'info'}>{labels[estado]}</Badge>;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-white">Historial de Ventas</h1>
          <p className="text-slate-400 mt-1">Todas tus transacciones ({ventas.length} total)</p>
        </div>
        <div className="flex gap-3">
          <Button
            onClick={() => navigate('/ventas/nueva')}
            variant="primary"
            className="flex items-center gap-2"
          >
            <Plus size={20} />
            Nueva Venta
          </Button>
          <ExportButton
            tipo="ventas"
            datos={ventas}
            nombreArchivo="Ventas_Historial"
          />
        </div>
      </div>

      {/* Filtros */}
      <Card title="Filtros">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <Input
            label="Buscar Nota #"
            placeholder="Ej: 123"
            value={filtros.busqueda}
            onChange={(e) => handleFiltroChange('busqueda', e.target.value)}
          />

          <div>
            <label className="block text-sm font-medium text-slate-200 mb-2">Cliente</label>
            <select
              value={filtros.clienteId}
              onChange={(e) => handleFiltroChange('clienteId', e.target.value)}
              className="w-full px-4 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
            >
              <option value="">Todos</option>
              {clientes.map(c => (
                <option key={c.id} value={c.id}>{c.nombre}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-200 mb-2">Estado</label>
            <select
              value={filtros.estadoPago}
              onChange={(e) => handleFiltroChange('estadoPago', e.target.value)}
              className="w-full px-4 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
            >
              <option value="">Todos</option>
              <option value="pagado">Pagado</option>
              <option value="no_pagado">No Pagado</option>
              <option value="pendiente_de_completar">Pendiente</option>
            </select>
          </div>

          <Input
            label="Desde"
            type="date"
            value={filtros.desde}
            onChange={(e) => handleFiltroChange('desde', e.target.value)}
          />

          <Input
            label="Hasta"
            type="date"
            value={filtros.hasta}
            onChange={(e) => handleFiltroChange('hasta', e.target.value)}
          />
        </div>
      </Card>

      {/* Tabla */}
      <Card noPadding>
        {loading ? (
          <div className="text-center py-12">
            <p className="text-slate-400">Cargando ventas...</p>
          </div>
        ) : ventasFiltradas.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-slate-400">No hay ventas con esos filtros</p>
          </div>
        ) : (
          <>
            <table className="w-full">
              <thead className="border-b border-slate-700 bg-slate-900/50">
                <tr>
                  <th className="px-6 py-4 text-left text-slate-300 font-medium">#Nota</th>
                  <th className="px-6 py-4 text-left text-slate-300 font-medium">Cliente</th>
                  <th className="px-6 py-4 text-left text-slate-300 font-medium">Fecha</th>
                  <th className="px-6 py-4 text-right text-slate-300 font-medium">Monto</th>
                  <th className="px-6 py-4 text-center text-slate-300 font-medium">Estado</th>
                  <th className="px-6 py-4 text-center text-slate-300 font-medium">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {ventasPaginadas.map((venta) => (
                  <tr key={venta.id} className="hover:bg-slate-800/50 transition-colors">
                    <td className="px-6 py-4 text-blue-400 font-semibold">#{venta.numero_nota}</td>
                    <td className="px-6 py-4">
                      <p className="text-white">{getClienteNombre(venta.cliente_id)}</p>
                    </td>
                    <td className="px-6 py-4 text-slate-300">
                      {new Date(venta.fecha_venta).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="text-green-400 font-medium">${venta.monto_final.toFixed(2)}</span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      {getEstadoBadge(venta.estado_pago)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => setDetalleModal(venta)}
                          className="p-2 text-blue-400 hover:bg-blue-500/20 rounded-lg transition-colors"
                          title="Ver detalles"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          onClick={() => setNotaRemisionModal(venta)}
                          className="p-2 text-purple-400 hover:bg-purple-500/20 rounded-lg transition-colors"
                          title="Generar nota de remisión"
                        >
                          <FileText size={16} />
                        </button>
                        <button
                          onClick={() => navigate(`/ventas/${venta.id}/editar`)}
                          className="p-2 text-green-400 hover:bg-green-500/20 rounded-lg transition-colors"
                          title="Editar venta"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => setDeleteModal(venta)}
                          className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors"
                          title="Eliminar"
                          disabled={venta.estado_pago === 'pagado'}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Paginación */}
            {totalPages > 1 && (
              <div className="px-6 py-4 border-t border-slate-700 flex items-center justify-between bg-slate-900/50">
                <p className="text-slate-400 text-sm">
                  Mostrando {page * pageSize + 1}-{Math.min((page + 1) * pageSize, ventasFiltradas.length)} de {ventasFiltradas.length}
                </p>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={page === 0}
                    onClick={() => setPage(Math.max(0, page - 1))}
                  >
                    Anterior
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={page >= totalPages - 1}
                    onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
                  >
                    Siguiente
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>

      {/* Modal Detalles */}
      <Modal
        isOpen={!!detalleModal}
        onClose={() => setDetalleModal(null)}
        title={`Detalles Venta #${detalleModal?.numero_nota}`}
      >
        {detalleModal && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-slate-400">Cliente</p>
                <p className="text-white font-medium">{getClienteNombre(detalleModal.cliente_id)}</p>
              </div>
              <div>
                <p className="text-slate-400">Fecha</p>
                <p className="text-white">{new Date(detalleModal.fecha_venta).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-slate-400">Estado</p>
                <p className="text-white">{getEstadoBadge(detalleModal.estado_pago)}</p>
              </div>
              <div>
                <p className="text-slate-400">Método de Pago</p>
                <p className="text-white">{detalleModal.metodo_pago || 'N/A'}</p>
              </div>
            </div>

            <div className="border-t border-slate-700 pt-4">
              <h4 className="text-white font-medium mb-3">Productos</h4>
              {detalleModal.detalles && detalleModal.detalles.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead className="border-b border-slate-600">
                      <tr>
                        <th className="px-3 py-2 text-left text-slate-300">Tipo</th>
                        <th className="px-3 py-2 text-right text-slate-300">Cantidad</th>
                        <th className="px-3 py-2 text-right text-slate-300">Precio</th>
                        <th className="px-3 py-2 text-right text-slate-300">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700">
                      {detalleModal.detalles.map((detalle, i) => (
                        <tr key={i}>
                          <td className="px-3 py-2 text-slate-300">
                            {detalle.tipo_hilo}
                          </td>
                          <td className="px-3 py-2 text-right text-slate-300">
                            {detalle.cantidad.toFixed(2)}
                          </td>
                          <td className="px-3 py-2 text-right text-slate-300">
                            ${detalle.precio_unitario.toFixed(2)}
                          </td>
                          <td className="px-3 py-2 text-right text-green-400 font-medium">
                            ${detalle.subtotal.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-sm text-slate-400">No hay detalles</p>
              )}
            </div>

            <div className="border-t border-slate-700 pt-4 space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-400">Subtotal:</span>
                <span className="text-white">${detalleModal.monto_total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Descuento:</span>
                <span className="text-white">-${detalleModal.descuento_aplicado?.toFixed(2) || '0.00'}</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-blue-400">
                <span>Total:</span>
                <span>${detalleModal.monto_final.toFixed(2)}</span>
              </div>
            </div>

            {detalleModal.notas && (
              <div className="bg-slate-900/50 rounded-lg p-3">
                <p className="text-xs text-slate-400 mb-1">Notas</p>
                <p className="text-slate-200 text-sm">{detalleModal.notas}</p>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Modal Eliminación */}
      <Modal
        isOpen={!!deleteModal}
        onClose={() => setDeleteModal(null)}
        title="Confirmar eliminación"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteModal(null)}>
              Cancelar
            </Button>
            <Button
              variant="danger"
              onClick={() => handleDelete(deleteModal?.id, deleteModal?.numero_nota)}
            >
              Eliminar
            </Button>
          </>
        }
      >
        <p className="text-slate-300">
          ¿Estás seguro de que deseas eliminar la venta <strong>#{deleteModal?.numero_nota}</strong>?
        </p>
        <p className="text-slate-400 text-sm mt-2">
          Esta acción no se puede deshacer.
        </p>
      </Modal>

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
