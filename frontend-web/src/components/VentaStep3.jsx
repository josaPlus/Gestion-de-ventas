import { useState, useEffect } from 'react';
import Button from './Button';
import Card from './Card';
import Input from './Input';
import Badge from './Badge';
import { ChevronLeft } from 'lucide-react';
import { TIPOS_HILO, ESTADOS_PAGO, METODOS_PAGO } from '../utils/constants';

export default function VentaStep3({
  cliente,
  lineas,
  proximoNumeroNota,
  onConfirm,
  onPrevious,
  loading
}) {
  const [estadoPago, setEstadoPago] = useState('no_pagado');
  const [metodoPago, setMetodoPago] = useState('efectivo');
  const [descuentoPorcentaje, setDescuentoPorcentaje] = useState('0');
  const [notas, setNotas] = useState('');
  const [error, setError] = useState('');

  const subtotal = lineas.reduce((sum, linea) => sum + linea.subtotal, 0);
  const descuento = (subtotal * parseFloat(descuentoPorcentaje)) / 100;
  const montoFinal = subtotal - descuento;

  const handleConfirm = () => {
    setError('');

    if (estadoPago === 'pagado' && !metodoPago) {
      setError('Debes seleccionar un método de pago');
      return;
    }

    const ventaData = {
      clienteId: cliente.id,
      numeroNota: proximoNumeroNota,
      fechaVenta: new Date().toISOString().split('T')[0],
      estadoPago,
      metodoPago: estadoPago === 'pagado' ? metodoPago : null,
      detalles: lineas.map(l => ({
        tipo_hilo: l.tipo_hilo,
        cantidad: l.cantidad,
        precio_unitario: l.precio_unitario
      })),
      notas: notas || null
    };

    onConfirm(ventaData);
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold text-white mb-2">Paso 3: Resumen y Pago</h3>
        <p className="text-slate-400">Revisa los datos antes de confirmar</p>
      </div>

      {/* Resumen */}
      <Card title="Resumen de la Venta">
        <div className="space-y-4">
          <div className="bg-slate-900/50 rounded-lg p-4 space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Número de Nota:</span>
              <Badge variant="primary">#{proximoNumeroNota}</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Cliente:</span>
              <span className="text-white font-medium">{cliente.nombre}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Fecha:</span>
              <span className="text-white">{new Date().toLocaleDateString()}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Líneas:</span>
              <span className="text-white">{lineas.length} producto(s)</span>
            </div>
          </div>

          {/* Detalles de líneas */}
          <div className="border-t border-slate-700 pt-4">
            <h4 className="text-slate-300 font-medium mb-2">Detalles</h4>
            <div className="space-y-2 text-sm">
              {lineas.map((linea, i) => (
                <div key={i} className="flex justify-between text-slate-400">
                  <span>
                    {TIPOS_HILO.find(t => t.id === linea.tipo_hilo)?.label} - {linea.cantidad} × ${linea.precio_unitario}
                  </span>
                  <span className="text-white">${linea.subtotal.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Totales */}
          <div className="border-t border-slate-700 pt-4 space-y-2">
            <div className="flex justify-between text-slate-400">
              <span>Subtotal:</span>
              <span className="text-white">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-yellow-400">
              <span>Descuento ({descuentoPorcentaje}%):</span>
              <span>-${descuento.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold border-t border-slate-700 pt-2">
              <span className="text-slate-300">TOTAL A PAGAR:</span>
              <span className="text-blue-400">${montoFinal.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Opciones de descuento y pago */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Descuento Adicional (%)"
            type="number"
            placeholder="0"
            value={descuentoPorcentaje}
            onChange={(e) => setDescuentoPorcentaje(e.target.value)}
            min="0"
            max="100"
            step="0.01"
            helperText="Descuento manual a aplicar"
          />

          <div>
            <label className="block text-sm font-medium text-slate-200 mb-2">
              Estado de Pago
            </label>
            <select
              value={estadoPago}
              onChange={(e) => setEstadoPago(e.target.value)}
              className="w-full px-4 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
            >
              {ESTADOS_PAGO.map(estado => (
                <option key={estado.id} value={estado.id}>
                  {estado.label}
                </option>
              ))}
            </select>
          </div>

          {estadoPago === 'pagado' && (
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-2">
                Método de Pago
              </label>
              <select
                value={metodoPago}
                onChange={(e) => setMetodoPago(e.target.value)}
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
        </div>

        <div className="mt-4">
          <label className="block text-sm font-medium text-slate-200 mb-2">
            Notas (Opcional)
          </label>
          <textarea
            value={notas}
            onChange={(e) => setNotas(e.target.value)}
            placeholder="Observaciones adicionales..."
            rows="3"
            className="w-full px-4 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
          />
        </div>
      </Card>

      {error && (
        <div className="bg-red-900/20 border border-red-700 rounded-lg p-4 text-red-300 text-sm">
          {error}
        </div>
      )}

      <div className="flex justify-between">
        <Button
          variant="secondary"
          onClick={onPrevious}
          disabled={loading}
        >
          <ChevronLeft size={20} className="mr-2 inline" />
          Anterior
        </Button>
        <Button
          variant="success"
          onClick={handleConfirm}
          loading={loading}
          disabled={loading}
        >
          Confirmar Venta
        </Button>
      </div>
    </div>
  );
}
