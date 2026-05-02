import { useState } from 'react';
import Button from './Button';
import Card from './Card';
import Input from './Input';
import { Plus, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import { TIPOS_HILO } from '../utils/constants';

export default function VentaStep2({ lineas, onNext, onPrevious, loading }) {
  const [tipo_hilo, setTipoHilo] = useState('numero_20');
  const [cantidad, setCantidad] = useState('');
  const [precio_unitario, setPrecioUnitario] = useState('');
  const [error, setError] = useState('');

  const handleAgregar = () => {
    setError('');

    if (!cantidad || isNaN(cantidad) || parseFloat(cantidad) <= 0) {
      setError('Cantidad inválida');
      return;
    }

    if (!precio_unitario || isNaN(precio_unitario) || parseFloat(precio_unitario) <= 0) {
      setError('Precio inválido');
      return;
    }

    const subtotal = parseFloat(cantidad) * parseFloat(precio_unitario);
    const nuevaLinea = {
      id: Date.now(),
      tipo_hilo,
      cantidad: parseFloat(cantidad),
      precio_unitario: parseFloat(precio_unitario),
      subtotal
    };

    onNext([...lineas, nuevaLinea]);
    setTipoHilo('numero_20');
    setCantidad('');
    setPrecioUnitario('');
  };

  const handleEliminar = (id) => {
    onNext(lineas.filter(l => l.id !== id));
  };

  const handleNext = () => {
    if (lineas.length === 0) {
      setError('Debes agregar al menos una línea de hilo');
      return;
    }
    onNext(lineas);
  };

  const total = lineas.reduce((sum, linea) => sum + linea.subtotal, 0);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold text-white mb-2">Paso 2: Agregar Líneas de Hilo</h3>
        <p className="text-slate-400">Especifica qué tipos y cantidades de hilo se venden</p>
      </div>

      <Card>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-2">
                Tipo de Hilo
              </label>
              <select
                value={tipo_hilo}
                onChange={(e) => setTipoHilo(e.target.value)}
                className="w-full px-4 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
              >
                {TIPOS_HILO.map(tipo => (
                  <option key={tipo.id} value={tipo.id}>
                    {tipo.label}
                  </option>
                ))}
              </select>
            </div>

            <Input
              label="Cantidad"
              type="number"
              placeholder="0.00"
              value={cantidad}
              onChange={(e) => setCantidad(e.target.value)}
              step="0.01"
              min="0"
            />

            <Input
              label="Precio Unitario"
              type="number"
              placeholder="0.00"
              value={precio_unitario}
              onChange={(e) => setPrecioUnitario(e.target.value)}
              step="0.01"
              min="0"
            />
          </div>

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <Button
            type="button"
            variant="secondary"
            onClick={handleAgregar}
            fullWidth
          >
            <Plus size={20} className="inline mr-2" />
            Agregar Línea
          </Button>
        </div>
      </Card>

      {/* Tabla de líneas */}
      {lineas.length > 0 && (
        <Card title={`Líneas Agregadas (${lineas.length})`}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-700">
                <tr>
                  <th className="px-4 py-3 text-left text-slate-300">Tipo</th>
                  <th className="px-4 py-3 text-right text-slate-300">Cantidad</th>
                  <th className="px-4 py-3 text-right text-slate-300">Precio Unit.</th>
                  <th className="px-4 py-3 text-right text-slate-300">Subtotal</th>
                  <th className="px-4 py-3 text-center text-slate-300">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {lineas.map(linea => (
                  <tr key={linea.id} className="hover:bg-slate-800/50">
                    <td className="px-4 py-3">
                      {TIPOS_HILO.find(t => t.id === linea.tipo_hilo)?.label}
                    </td>
                    <td className="px-4 py-3 text-right">{linea.cantidad.toFixed(2)}</td>
                    <td className="px-4 py-3 text-right">${linea.precio_unitario.toFixed(2)}</td>
                    <td className="px-4 py-3 text-right font-medium text-green-400">
                      ${linea.subtotal.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => handleEliminar(linea.id)}
                        className="text-red-400 hover:bg-red-500/20 p-2 rounded transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
                <tr className="font-semibold bg-slate-900/50">
                  <td colSpan="3" className="px-4 py-3 text-right">TOTAL:</td>
                  <td className="px-4 py-3 text-right text-blue-400">
                    ${total.toFixed(2)}
                  </td>
                  <td></td>
                </tr>
              </tbody>
            </table>
          </div>
        </Card>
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
          variant="primary"
          onClick={handleNext}
          disabled={lineas.length === 0 || loading}
        >
          Siguiente
          <ChevronRight size={20} className="ml-2 inline" />
        </Button>
      </div>
    </div>
  );
}
