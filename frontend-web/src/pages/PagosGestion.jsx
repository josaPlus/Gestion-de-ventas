import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchSaldosPendientesThunk, registrarPagoThunk } from '../redux/thunks/pagosThunks';
import { fetchVentasThunk } from '../redux/thunks/ventasThunks';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import Modal from '../components/Modal';
import Badge from '../components/Badge';
import ExportButton from '../components/ExportButton';
import { DollarSign, AlertCircle, Check } from 'lucide-react';

export default function PagosGestion() {
  const dispatch = useDispatch();
  const { saldosPendientes, loading } = useSelector(state => state.pagos);
  const { ventas } = useSelector(state => state.ventas);

  const [registrarModal, setRegistrarModal] = useState(null);
  const [formData, setFormData] = useState({
    ventaId: '',
    montoPagado: '',
    metodoPago: 'efectivo',
    referencia: '',
    fechaPago: new Date().toISOString().split('T')[0]
  });
  const [error, setError] = useState('');

  useEffect(() => {
    dispatch(fetchSaldosPendientesThunk());
    dispatch(fetchVentasThunk());
  }, [dispatch]);

  const handleRegistrarClick = (saldo) => {
    setRegistrarModal(saldo);
    setFormData({
      ventaId: '',
      montoPagado: saldo.monto_pendiente || '',
      metodoPago: 'efectivo',
      referencia: '',
      fechaPago: new Date().toISOString().split('T')[0]
    });
    setError('');
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (error) setError('');
  };

  const handleRegistrarPago = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.ventaId) {
      setError('Debes seleccionar una nota');
      return;
    }

    if (!formData.montoPagado || parseFloat(formData.montoPagado) <= 0) {
      setError('El monto debe ser mayor a 0');
      return;
    }

    const venta = ventas.find(v => v.id === parseInt(formData.ventaId));
    if (!venta) {
      setError('Nota no encontrada');
      return;
    }

    const montoPendiente = venta.monto_pendiente || venta.monto_final;
    if (parseFloat(formData.montoPagado) > parseFloat(montoPendiente || 0)) {
      setError(`El monto no puede ser mayor a $${(montoPendiente || 0).toFixed(2)}`);
      return;
    }

    const datos = {
      notaId: parseInt(formData.ventaId),
      montoPagado: parseFloat(formData.montoPagado),
      metodoPago: formData.metodoPago,
      fechaPago: formData.fechaPago,
      referencia: formData.referencia || null
    };

    const success = await dispatch(registrarPagoThunk(datos));
    if (success) {
      setRegistrarModal(null);
      dispatch(fetchSaldosPendientesThunk());
      dispatch(fetchVentasThunk());
    }
  };

  // Calcular totales
  // Total vendido y pagado se calculan de TODAS las ventas (no solo pendientes)
  const totalVendido = ventas.reduce((sum, v) => sum + (v.monto_final || 0), 0);
  const totalPagado = ventas.reduce((sum, v) => sum + ((v.monto_final || 0) - (v.monto_pendiente || 0)), 0);
  // Saldo pendiente sí viene del endpoint filtrado (solo con deuda)
  const totalPendiente = saldosPendientes.reduce((sum, s) => sum + (s.monto_pendiente || 0), 0);

  // Clientes con saldo pendiente
  const clientesConSaldo = saldosPendientes.filter(s => (s.monto_pendiente || 0) > 0);

  // Obtener notas pendientes de un cliente
  const getNotasPendientesByCliente = (clienteId) => {
    return ventas.filter(v =>
      v.cliente_id === clienteId &&
      (v.estado_pago === 'no_pagado' || v.estado_pago === 'pendiente_de_completar')
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-white">Gestión de Pagos</h1>
          <p className="text-slate-400 mt-1">Gestiona cobros pendientes y registra pagos</p>
        </div>
        <ExportButton
          tipo="pagos"
          datos={ventas.filter(v => v.estado_pago === 'no_pagado' || v.estado_pago === 'pendiente_de_completar')}
          nombreArchivo="Pagos_Pendientes"
        />
      </div>

      {/* Métricas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-slate-400 text-sm mb-2">Total Vendido</p>
              <p className="text-3xl font-bold text-blue-400">${totalVendido.toFixed(2)}</p>
            </div>
            <div className="p-3 bg-blue-500/20 rounded-lg">
              <DollarSign size={24} className="text-blue-400" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-slate-400 text-sm mb-2">Total Pagado</p>
              <p className="text-3xl font-bold text-green-400">${totalPagado.toFixed(2)}</p>
            </div>
            <div className="p-3 bg-green-500/20 rounded-lg">
              <Check size={24} className="text-green-400" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-slate-400 text-sm mb-2">Saldo Pendiente</p>
              <p className="text-3xl font-bold text-yellow-400">${totalPendiente.toFixed(2)}</p>
            </div>
            <div className="p-3 bg-yellow-500/20 rounded-lg">
              <AlertCircle size={24} className="text-yellow-400" />
            </div>
          </div>
        </Card>
      </div>

      {/* Tabla de clientes con saldo */}
      <Card noPadding title="Clientes con Saldo Pendiente">
        {loading ? (
          <div className="text-center py-12">
            <p className="text-slate-400">Cargando saldos pendientes...</p>
          </div>
        ) : clientesConSaldo.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-slate-400">¡Excelente! No hay saldos pendientes</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-slate-700 bg-slate-900/50">
                <tr>
                  <th className="px-6 py-4 text-left text-slate-300 font-medium">Cliente</th>
                  <th className="px-6 py-4 text-right text-slate-300 font-medium">Total Vendido</th>
                  <th className="px-6 py-4 text-right text-slate-300 font-medium">Saldo Pendiente</th>
                  <th className="px-6 py-4 text-center text-slate-300 font-medium">% Pagado</th>
                  <th className="px-6 py-4 text-center text-slate-300 font-medium">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {clientesConSaldo.map((saldo) => {
                  const porcentajePagado = saldo.monto_total > 0
                    ? Math.round(((saldo.monto_total - saldo.monto_pendiente) / saldo.monto_total) * 100)
                    : 0;

                  return (
                    <tr key={saldo.cliente_id} className="hover:bg-slate-800/50 transition-colors">
                      <td className="px-6 py-4">
                        <p className="text-white font-medium">{saldo.nombre_cliente}</p>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className="text-slate-300">${saldo.monto_total.toFixed(2)}</span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Badge variant="warning">
                          ${saldo.monto_pendiente.toFixed(2)}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <div className="w-16 bg-slate-700 rounded-full h-2">
                            <div
                              className="bg-green-500 h-2 rounded-full transition-all"
                              style={{ width: `${porcentajePagado}%` }}
                            />
                          </div>
                          <span className="text-xs text-slate-400 w-8">{porcentajePagado}%</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <Button
                            size="sm"
                            variant="primary"
                            onClick={() => handleRegistrarClick(saldo)}
                          >
                            Registrar Pago
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Modal Registrar Pago */}
      <Modal
        isOpen={!!registrarModal}
        onClose={() => setRegistrarModal(null)}
        title={`Registrar Pago - ${registrarModal?.nombre_cliente}`}
      >
        {registrarModal && (
          <form onSubmit={handleRegistrarPago} className="space-y-6">
            {/* Info del cliente */}
            <div className="bg-slate-900/50 rounded-lg p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Total vendido:</span>
                <span className="text-white font-medium">${registrarModal.monto_total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Saldo pendiente:</span>
                <span className="text-yellow-400 font-medium">${registrarModal.monto_pendiente.toFixed(2)}</span>
              </div>
            </div>

            {/* Seleccionar nota */}
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-2">
                Selecciona la Nota a Pagar
              </label>
              <select
                name="ventaId"
                value={formData.ventaId}
                onChange={handleFormChange}
                className="w-full px-4 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
              >
                <option value="">-- Selecciona una nota --</option>
                {getNotasPendientesByCliente(registrarModal.cliente_id).map(venta => (
                  <option key={venta.id} value={venta.id}>
                    Nota #{venta.numero_nota} - ${venta.monto_pendiente?.toFixed(2) || venta.monto_final.toFixed(2)}
                  </option>
                ))}
              </select>
            </div>

            {/* Monto a pagar */}
            <Input
              label="Monto a Pagar"
              name="montoPagado"
              type="number"
              step="0.01"
              value={formData.montoPagado}
              onChange={handleFormChange}
              placeholder="0.00"
            />

            {/* Fecha de pago */}
            <Input
              label="Fecha de Pago"
              name="fechaPago"
              type="date"
              value={formData.fechaPago}
              onChange={handleFormChange}
            />

            {/* Método de pago */}
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-2">
                Método de Pago
              </label>
              <select
                name="metodoPago"
                value={formData.metodoPago}
                onChange={handleFormChange}
                className="w-full px-4 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
              >
                <option value="efectivo">Efectivo</option>
                <option value="transferencia">Transferencia Bancaria</option>
                <option value="cheque">Cheque</option>
                <option value="tarjeta">Tarjeta de Crédito</option>
                <option value="otro">Otro</option>
              </select>
            </div>

            {/* Referencia */}
            <Input
              label="Referencia (Opcional)"
              name="referencia"
              value={formData.referencia}
              onChange={handleFormChange}
              placeholder="Número de transacción, cheque, etc."
            />

            {/* Error */}
            {error && (
              <div className="bg-red-900/20 border border-red-700 rounded-lg p-4 text-red-300 text-sm">
                {error}
              </div>
            )}

            {/* Botones */}
            <div className="flex gap-3 pt-4">
              <Button
                type="submit"
                variant="primary"
                loading={loading}
                disabled={loading}
              >
                Registrar Pago
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setRegistrarModal(null)}
                disabled={loading}
              >
                Cancelar
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
