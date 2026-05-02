import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchClientesThunk } from '../redux/thunks/clientesThunks';
import { createVentaThunk, fetchProximoNumeroThunk } from '../redux/thunks/ventasThunks';
import Card from '../components/Card';
import VentaStep1 from '../components/VentaStep1';
import VentaStep2 from '../components/VentaStep2';
import VentaStep3 from '../components/VentaStep3';
import { ArrowLeft } from 'lucide-react';

export default function VentaNueva() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { clientes, loading: clientesLoading } = useSelector(state => state.clientes);
  const { proximoNumeroNota, loading: ventasLoading } = useSelector(state => state.ventas);

  const [step, setStep] = useState(1);
  const [selectedCliente, setSelectedCliente] = useState(null);
  const [lineas, setLineas] = useState([]);

  useEffect(() => {
    dispatch(fetchClientesThunk());
    dispatch(fetchProximoNumeroThunk());
  }, [dispatch]);

  const handleStep1Next = (cliente) => {
    setSelectedCliente(cliente);
    setStep(2);
  };

  const handleStep2Next = (nuevasLineas) => {
    setLineas(nuevasLineas);
    setStep(3);
  };

  const handleStep3Confirm = async (ventaData) => {
    const resultado = await dispatch(createVentaThunk(ventaData));
    if (resultado) {
      navigate('/ventas');
    }
  };

  const loading = clientesLoading || ventasLoading;

  return (
    <div className="space-y-6">
      {/* Header */}
      <button
        onClick={() => navigate('/ventas')}
        className="flex items-center gap-2 text-blue-400 hover:text-blue-300 transition-colors"
      >
        <ArrowLeft size={20} />
        Volver a Ventas
      </button>

      {/* Progress */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">Nueva Venta</h1>
        <div className="flex gap-2">
          {[1, 2, 3].map(num => (
            <div
              key={num}
              className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-colors ${
                step === num
                  ? 'bg-blue-600 text-white'
                  : step > num
                  ? 'bg-green-600 text-white'
                  : 'bg-slate-700 text-slate-400'
              }`}
            >
              {num}
            </div>
          ))}
        </div>
      </div>

      {/* Content */}
      <Card className="min-h-[500px]">
        {step === 1 && (
          <VentaStep1
            clientes={clientes}
            selectedCliente={selectedCliente}
            onNext={handleStep1Next}
            loading={loading}
          />
        )}

        {step === 2 && (
          <VentaStep2
            lineas={lineas}
            onNext={handleStep2Next}
            onPrevious={() => setStep(1)}
            loading={loading}
          />
        )}

        {step === 3 && selectedCliente && (
          <VentaStep3
            cliente={selectedCliente}
            lineas={lineas}
            proximoNumeroNota={proximoNumeroNota}
            onConfirm={handleStep3Confirm}
            onPrevious={() => setStep(2)}
            loading={loading}
          />
        )}
      </Card>

      {/* Info */}
      <div className="bg-slate-900/50 border border-slate-700 rounded-lg p-4 text-sm text-slate-300">
        <p>
          <strong>Paso {step} de 3:</strong> {
            step === 1 ? 'Selecciona un cliente para esta venta'
            : step === 2 ? 'Agrega los tipos y cantidades de hilo'
            : 'Revisa el resumen y confirma la venta'
          }
        </p>
      </div>
    </div>
  );
}
