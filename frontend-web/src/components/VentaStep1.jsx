import { useState } from 'react';
import Input from './Input';
import Button from './Button';
import Card from './Card';
import { ChevronRight } from 'lucide-react';

export default function VentaStep1({ clientes, selectedCliente, onNext, loading }) {
  const [clienteId, setClienteId] = useState(selectedCliente?.id || '');
  const [error, setError] = useState('');

  const handleNext = () => {
    if (!clienteId) {
      setError('Debes seleccionar un cliente');
      return;
    }
    const cliente = clientes.find(c => c.id === parseInt(clienteId));
    onNext(cliente);
  };

  const clienteActual = clientes.find(c => c.id === parseInt(clienteId));

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold text-white mb-2">Paso 1: Seleccionar Cliente</h3>
        <p className="text-slate-400">Elige el cliente para esta venta</p>
      </div>

      <Card>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-200 mb-2">
              Cliente <span className="text-red-500">*</span>
            </label>
            <select
              value={clienteId}
              onChange={(e) => {
                setClienteId(e.target.value);
                setError('');
              }}
              className="w-full px-4 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            >
              <option value="">-- Selecciona un cliente --</option>
              {clientes.map(cliente => (
                <option key={cliente.id} value={cliente.id}>
                  {cliente.nombre} {cliente.telefono ? `(${cliente.telefono})` : ''}
                </option>
              ))}
            </select>
            {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
          </div>

          {clienteActual && (
            <div className="bg-blue-900/20 border border-blue-700 rounded-lg p-4">
              <h4 className="text-white font-medium mb-2">Información del Cliente</h4>
              <div className="grid grid-cols-2 gap-4 text-sm text-slate-300">
                <div>
                  <p className="text-slate-400">Nombre</p>
                  <p className="font-medium">{clienteActual.nombre}</p>
                </div>
                <div>
                  <p className="text-slate-400">Teléfono</p>
                  <p className="font-medium">{clienteActual.telefono || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-slate-400">Domicilio</p>
                  <p className="font-medium">{clienteActual.domicilio || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-slate-400">Ciudad</p>
                  <p className="font-medium">{clienteActual.ciudad || 'N/A'}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </Card>

      <div className="flex justify-end">
        <Button
          variant="primary"
          onClick={handleNext}
          disabled={!clienteId || loading}
        >
          Siguiente
          <ChevronRight size={20} className="ml-2 inline" />
        </Button>
      </div>
    </div>
  );
}
