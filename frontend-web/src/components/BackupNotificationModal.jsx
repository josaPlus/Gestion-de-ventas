import { useState } from 'react';
import { AlertCircle, HardDrive, Download } from 'lucide-react';
import Modal from './Modal';
import Button from './Button';
import { useDispatch, useSelector } from 'react-redux';
import { crearBackupManualThunk } from '../redux/thunks/backupThunks';

export default function BackupNotificationModal({ isOpen, onClose, estadoAlmacenamiento }) {
  const dispatch = useDispatch();
  const { clientes } = useSelector(state => state.clientes);
  const { ventas } = useSelector(state => state.ventas);
  const { pagos } = useSelector(state => state.pagos);
  const [creandoBackup, setCreandoBackup] = useState(false);

  const handleCrearBackup = async () => {
    setCreandoBackup(true);
    const datos = { clientes, ventas, pagos };
    const success = await dispatch(crearBackupManualThunk(datos));
    setCreandoBackup(false);
    if (success) {
      onClose();
    }
  };

  if (!estadoAlmacenamiento) return null;

  const { porcentajeUso, tamanioFormateado, limiteMB, superado } = estadoAlmacenamiento;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={superado ? "⚠️ Límite de Almacenamiento Superado" : "📦 Almacenamiento Próximo al Límite"}
    >
      <div className="space-y-6">
        {/* Indicador Visual */}
        <div className="bg-slate-900/50 rounded-lg p-4 space-y-3">
          <div className="flex items-center gap-3 text-sm">
            <HardDrive size={20} className={superado ? 'text-red-400' : 'text-yellow-400'} />
            <div>
              <p className="text-slate-400">Espacio Usado</p>
              <p className={`text-lg font-bold ${superado ? 'text-red-400' : 'text-yellow-400'}`}>
                {tamanioFormateado} de {limiteMB}MB
              </p>
            </div>
          </div>

          {/* Barra de progreso */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-slate-400">
              <span>Uso:</span>
              <span>{porcentajeUso}%</span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-3">
              <div
                className={`h-3 rounded-full transition-all ${
                  superado
                    ? 'bg-red-500'
                    : porcentajeUso >= 90
                    ? 'bg-orange-500'
                    : 'bg-yellow-500'
                }`}
                style={{ width: `${Math.min(porcentajeUso, 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Mensaje de alerta */}
        <div className={`rounded-lg p-4 ${superado ? 'bg-red-900/20 border border-red-700' : 'bg-yellow-900/20 border border-yellow-700'}`}>
          <p className={`text-sm ${superado ? 'text-red-300' : 'text-yellow-300'}`}>
            {superado
              ? '⚠️ Has alcanzado el límite máximo de almacenamiento. Debes crear un backup inmediatamente para evitar perder datos.'
              : '📢 Estás usando más del 80% del almacenamiento disponible. Te recomendamos crear un backup para mantener tu sistema óptimo.'}
          </p>
        </div>

        {/* Información sobre qué contiene el backup */}
        <div className="space-y-2 text-sm">
          <p className="text-slate-300 font-medium">El backup incluirá:</p>
          <ul className="space-y-1 text-slate-400">
            <li>✓ {clientes?.length || 0} clientes registrados</li>
            <li>✓ {ventas?.length || 0} ventas/notas registradas</li>
            <li>✓ {pagos?.length || 0} pagos registrados</li>
          </ul>
        </div>

        {/* Información sobre qué hacer después */}
        <div className="bg-slate-800/50 rounded-lg p-3 text-sm text-slate-300">
          <p className="font-medium mb-2">¿Qué sucede después?</p>
          <p>
            El backup se descargará como un archivo Excel en tu dispositivo. Guárdalo en un lugar seguro como carpeta de Documentos, nube, o pendrive.
          </p>
        </div>

        {/* Botones */}
        <div className="flex gap-3 pt-2">
          {superado ? (
            <Button
              onClick={handleCrearBackup}
              variant="danger"
              loading={creandoBackup}
              disabled={creandoBackup}
              className="flex-1"
            >
              <Download size={16} className="inline mr-2" />
              Crear Backup Ahora (Urgente)
            </Button>
          ) : (
            <Button
              onClick={handleCrearBackup}
              variant="primary"
              loading={creandoBackup}
              disabled={creandoBackup}
              className="flex-1"
            >
              <Download size={16} className="inline mr-2" />
              Crear Backup
            </Button>
          )}
          <Button
            onClick={onClose}
            variant="secondary"
            disabled={creandoBackup}
          >
            {superado ? 'Recordar Después' : 'Más Tarde'}
          </Button>
        </div>

        {/* Nota importante para caso crítico */}
        {superado && (
          <div className="bg-red-900/20 border border-red-700 rounded-lg p-3 text-xs text-red-300">
            <p>
              <strong>Nota:</strong> Si no creas un backup pronto, podrías perder datos. Considera que algunos datos podrían no sincronizarse correctamente.
            </p>
          </div>
        )}
      </div>
    </Modal>
  );
}
