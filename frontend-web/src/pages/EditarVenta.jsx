import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useEffect, useState } from 'react';
import { fetchVentaByIdThunk, updateVentaThunk } from '../redux/thunks/ventasThunks';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import Badge from '../components/Badge';
import { ArrowLeft } from 'lucide-react';
import { ESTADOS_PAGO, METODOS_PAGO, TIPOS_HILO } from '../utils/constants';

export default function EditarVenta() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { id } = useParams();
  const { loading } = useSelector(state => state.ventas);
  const { clientes } = useSelector(state => state.clientes);

  const [venta, setVenta] = useState(null);
  const [formData, setFormData] = useState({
    estadoPago: 'no_pagado',
    metodoPago: 'efectivo',
    notas: ''
  });
  const [error, setError] = useState('');

  useEffect(() => {
    loadVenta();
  }, [id]);

  const loadVenta = async () => {
    const ventaData = await dispatch(fetchVentaByIdThunk(id));
    if (ventaData) {
      setVenta(ventaData);
      setFormData({
        estadoPago: ventaData.estado_pago || 'no_pagado',
        metodoPago: ventaData.metodo_pago || 'efectivo',
        notas: ventaData.notas || ''
      });
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.estadoPago === 'pagado' && !formData.metodoPago) {
      setError('Debes seleccionar un método de pago');
      return;
    }

    const datos = {
      estadoPago: formData.estadoPago,
      notas: formData.notas || null,
      ...(formData.estadoPago === 'pagado' && { metodoPago: formData.metodoPago })
    };

    const success = await dispatch(updateVentaThunk(id, datos));
    if (success) {
      navigate('/ventas');
    }
  };

  if (!venta) {
    return (
      <div className="space-y-6">
        <button
          onClick={() => navigate('/ventas')}
          className="flex items-center gap-2 text-blue-400 hover:text-blue-300"
        >
          <ArrowLeft size={20} />
          Volver
        </button>
        <Card>
          <div className="text-center py-12">
            <p className="text-slate-400">Cargando venta...</p>
          </div>
        </Card>
      </div>
    );
  }

  const cliente = clientes.find(c => c.id === venta.cliente_id);
  const estadoOriginal = ESTADOS_PAGO.find(e => e.id === venta.estado_pago);

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate('/ventas')}
        className="flex items-center gap-2 text-blue-400 hover:text-blue-300 transition-colors"
      >
        <ArrowLeft size={20} />
        Volver a Ventas
      </button>

      <div>
        <h1 className="text-3xl font-bold text-white">Editar Venta</h1>
        <p className="text-slate-400 mt-1">Modifica el estado de pago y notas</p>
      </div>

      {/* Información de la venta */}
      <Card title={`Venta #${venta.numero_nota}`}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div>
            <p className="text-slate-400">Cliente</p>
            <p className="text-white font-medium">{cliente?.nombre || 'Desconocido'}</p>
          </div>
          <div>
            <p className="text-slate-400">Fecha</p>
            <p className="text-white">{new Date(venta.fecha_venta).toLocaleDateString()}</p>
          </div>
          <div>
            <p className="text-slate-400">Monto Total</p>
            <p className="text-white font-bold text-lg">${venta.monto_final.toFixed(2)}</p>
          </div>
        </div>
      </Card>

      {/* Detalles de productos */}
      <Card title="Productos en esta venta">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-700">
              <tr>
                <th className="px-4 py-3 text-left text-slate-300">Tipo</th>
                <th className="px-4 py-3 text-right text-slate-300">Cantidad</th>
                <th className="px-4 py-3 text-right text-slate-300">Precio Unit.</th>
                <th className="px-4 py-3 text-right text-slate-300">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {venta.detalles && venta.detalles.length > 0 ? (
                <>
                  {venta.detalles.map((detalle, i) => (
                    <tr key={i}>
                      <td className="px-4 py-3">
                        {TIPOS_HILO.find(t => t.id === detalle.tipo_hilo)?.label || detalle.tipo_hilo}
                      </td>
                      <td className="px-4 py-3 text-right">{detalle.cantidad.toFixed(2)}</td>
                      <td className="px-4 py-3 text-right">${detalle.precio_unitario.toFixed(2)}</td>
                      <td className="px-4 py-3 text-right text-green-400 font-medium">
                        ${detalle.subtotal.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </>
              ) : (
                <tr>
                  <td colSpan="4" className="px-4 py-3 text-center text-slate-400">
                    No hay detalles cargados
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Formulario de edición */}
      <Card title="Modificar Venta">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Estado actual */}
          <div className="bg-blue-900/20 border border-blue-700 rounded-lg p-4">
            <p className="text-sm text-slate-400 mb-2">Estado actual:</p>
            <Badge variant={estadoOriginal?.color || 'info'}>
              {estadoOriginal?.label || venta.estado_pago}
            </Badge>
          </div>

          {/* Cambiar estado */}
          <div>
            <label className="block text-sm font-medium text-slate-200 mb-2">
              Nuevo Estado de Pago
            </label>
            <select
              name="estadoPago"
              value={formData.estadoPago}
              onChange={handleChange}
              className="w-full px-4 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
            >
              {ESTADOS_PAGO.map(estado => (
                <option key={estado.id} value={estado.id}>
                  {estado.label}
                </option>
              ))}
            </select>
            <p className="text-xs text-slate-400 mt-1">
              Cambiar el estado de esta venta
            </p>
          </div>

          {/* Método de pago si es pagado */}
          {formData.estadoPago === 'pagado' && (
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-2">
                Método de Pago
              </label>
              <select
                name="metodoPago"
                value={formData.metodoPago}
                onChange={handleChange}
                className="w-full px-4 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
              >
                {METODOS_PAGO.map(metodo => (
                  <option key={metodo.id} value={metodo.id}>
                    {metodo.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Notas */}
          <div>
            <label className="block text-sm font-medium text-slate-200 mb-2">
              Notas
            </label>
            <textarea
              name="notas"
              value={formData.notas}
              onChange={handleChange}
              placeholder="Observaciones adicionales..."
              rows="4"
              className="w-full px-4 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {error && (
            <div className="bg-red-900/20 border border-red-700 rounded-lg p-4 text-red-300 text-sm">
              {error}
            </div>
          )}

          {/* Info importante */}
          <div className="bg-yellow-900/20 border border-yellow-700 rounded-lg p-4">
            <p className="text-yellow-300 text-sm">
              <strong>⚠️ Nota importante:</strong> Cambiar el estado a "Pagado" es una acción importante.
              Asegúrate de que hayas recibido el pago antes de confirmar.
            </p>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              variant="primary"
              loading={loading}
              disabled={loading}
            >
              Guardar Cambios
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate('/ventas')}
              disabled={loading}
            >
              Cancelar
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
