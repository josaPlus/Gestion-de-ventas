import { useState } from 'react';
import { FileText, Download } from 'lucide-react';
import Modal from './Modal';
import Button from './Button';
import { generarNotaRemisionPDF } from '../utils/notaRemisionPDF';
import { generarNotaRemisionExcel } from '../utils/notaRemisionExcel';

export default function GenerarNotaRemisionModal({ isOpen, onClose, venta, cliente, detallesVenta = [] }) {
  const [formato, setFormato] = useState('pdf'); // 'pdf' o 'excel'
  const [generando, setGenerando] = useState(false);

  const handleGenerar = async () => {
    if (!venta) return;

    setGenerando(true);
    try {
      if (formato === 'pdf') {
        generarNotaRemisionPDF(venta, cliente, detallesVenta);
      } else {
        generarNotaRemisionExcel(venta, cliente, detallesVenta);
      }
      onClose();
    } catch (error) {
      console.error('Error generando nota de remisión:', error);
    } finally {
      setGenerando(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Generar Nota de Remisión"
    >
      {venta && (
        <div className="space-y-6">
          {/* Información de la nota */}
          <div className="bg-slate-900/50 rounded-lg p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Nota #:</span>
              <span className="text-white font-medium">{venta.numero_nota}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Cliente:</span>
              <span className="text-white font-medium">{cliente?.nombre || 'No especificado'}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Monto Total:</span>
              <span className="text-green-400 font-medium">${venta.monto_final?.toFixed(2) || '0.00'}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Estado:</span>
              <span className={venta.estado_pago === 'pagado' ? 'text-green-400' : 'text-yellow-400'}>
                {venta.estado_pago === 'pagado' ? 'Pagado' : 'Pendiente'}
              </span>
            </div>
          </div>

          {/* Selector de formato */}
          <div>
            <label className="block text-sm font-medium text-slate-200 mb-3">
              Selecciona el formato de la nota:
            </label>
            <div className="grid grid-cols-2 gap-4">
              {/* Opción PDF */}
              <button
                onClick={() => setFormato('pdf')}
                className={`p-4 rounded-lg border-2 transition-all ${
                  formato === 'pdf'
                    ? 'border-blue-500 bg-blue-500/10'
                    : 'border-slate-600 bg-slate-900/30 hover:border-slate-500'
                }`}
              >
                <FileText size={24} className="mx-auto mb-2 text-blue-400" />
                <p className="font-medium text-slate-200">PDF</p>
                <p className="text-xs text-slate-400 mt-1">Listo para imprimir</p>
              </button>

              {/* Opción Excel */}
              <button
                onClick={() => setFormato('excel')}
                className={`p-4 rounded-lg border-2 transition-all ${
                  formato === 'excel'
                    ? 'border-green-500 bg-green-500/10'
                    : 'border-slate-600 bg-slate-900/30 hover:border-slate-500'
                }`}
              >
                <Download size={24} className="mx-auto mb-2 text-green-400" />
                <p className="font-medium text-slate-200">Excel</p>
                <p className="text-xs text-slate-400 mt-1">Editable</p>
              </button>
            </div>
          </div>

          {/* Descripción del formato seleccionado */}
          <div className="bg-slate-900/50 rounded-lg p-3 text-sm text-slate-300">
            {formato === 'pdf' ? (
              <>
                <p className="font-medium text-slate-200 mb-1">📄 Formato PDF</p>
                <p>Se generará un documento PDF profesional listo para imprimir directamente.</p>
              </>
            ) : (
              <>
                <p className="font-medium text-slate-200 mb-1">📊 Formato Excel</p>
                <p>Se generará un documento Excel editable que puedes modificar antes de imprimir.</p>
              </>
            )}
          </div>

          {/* Botones */}
          <div className="flex gap-3 pt-2">
            <Button
              onClick={handleGenerar}
              variant="primary"
              loading={generando}
              disabled={generando}
              className="flex-1"
            >
              <Download size={16} className="inline mr-2" />
              Generar {formato === 'pdf' ? 'PDF' : 'Excel'}
            </Button>
            <Button
              onClick={onClose}
              variant="secondary"
              disabled={generando}
            >
              Cancelar
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
