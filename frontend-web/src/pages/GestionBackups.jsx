import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { crearBackupManualThunk, verificarAlmacenamientoThunk } from '../redux/thunks/backupThunks';
import {
  obtenerEstadoAlmacenamiento,
  obtenerHistorialBackups,
  limpiarHistorialBackups,
  formatearTamano
} from '../utils/backupManager';
import Card from '../components/Card';
import Button from '../components/Button';
import { HardDrive, Download, Trash2, RotateCw, AlertCircle, CheckCircle } from 'lucide-react';
import moment from 'moment';

export default function GestionBackups() {
  const dispatch = useDispatch();
  const { clientes } = useSelector(state => state.clientes);
  const { ventas } = useSelector(state => state.ventas);
  const { pagos } = useSelector(state => state.pagos);

  const [estadoAlmacenamiento, setEstadoAlmacenamiento] = useState(null);
  const [historialBackups, setHistorialBackups] = useState([]);
  const [creandoBackup, setCreandoBackup] = useState(false);
  const [limiteMB, setLimiteMB] = useState(500);

  useEffect(() => {
    actualizarEstadoAlmacenamiento();
    cargarHistorialBackups();
  }, []);

  const actualizarEstadoAlmacenamiento = () => {
    const estado = obtenerEstadoAlmacenamiento(limiteMB);
    setEstadoAlmacenamiento(estado);
  };

  const cargarHistorialBackups = () => {
    const historial = obtenerHistorialBackups();
    setHistorialBackups(historial);
  };

  const handleCrearBackup = async () => {
    setCreandoBackup(true);
    const datos = { clientes, ventas, pagos };
    const success = await dispatch(crearBackupManualThunk(datos));
    setCreandoBackup(false);

    if (success) {
      setTimeout(() => {
        actualizarEstadoAlmacenamiento();
        cargarHistorialBackups();
      }, 500);
    }
  };

  const handleLimpiarHistorial = () => {
    if (window.confirm('¿Estás seguro de que deseas limpiar el historial de backups?')) {
      limpiarHistorialBackups();
      setHistorialBackups([]);
    }
  };

  const handleCambiarLimite = (nuevoLimite) => {
    setLimiteMB(nuevoLimite);
    localStorage.setItem('backupLimiteMB', nuevoLimite.toString());
    setTimeout(actualizarEstadoAlmacenamiento, 100);
  };

  if (!estadoAlmacenamiento) {
    return <div className="text-slate-400">Cargando...</div>;
  }

  const { tamanioFormateado, porcentajeUso, superado, proximoALimite } = estadoAlmacenamiento;

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div>
        <h1 className="text-3xl font-bold text-white">Gestión de Backups</h1>
        <p className="text-slate-400 mt-1">Crea y administra copias de seguridad de tus datos</p>
      </div>

      {/* Estado de Almacenamiento */}
      <Card title="Estado de Almacenamiento" className="border-l-4" style={{ borderLeftColor: superado ? '#dc2626' : proximoALimite ? '#f59e0b' : '#10b981' }}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Indicador circular */}
          <div className="flex flex-col items-center justify-center">
            <div className="relative w-32 h-32">
              <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke="#334155"
                  strokeWidth="8"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke={superado ? '#dc2626' : proximoALimite ? '#f59e0b' : '#10b981'}
                  strokeWidth="8"
                  strokeDasharray={`${(porcentajeUso / 100) * 283} 283`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <p className={`text-2xl font-bold ${superado ? 'text-red-400' : proximoALimite ? 'text-yellow-400' : 'text-green-400'}`}>
                  {porcentajeUso}%
                </p>
                <p className="text-xs text-slate-400">Usado</p>
              </div>
            </div>
          </div>

          {/* Detalles */}
          <div className="space-y-4">
            <div>
              <p className="text-slate-400 text-sm">Espacio Actual</p>
              <p className="text-2xl font-bold text-white">{tamanioFormateado}</p>
            </div>
            <div>
              <p className="text-slate-400 text-sm">Límite Configurado</p>
              <p className="text-xl font-medium text-slate-300">{limiteMB} MB</p>
            </div>
            {superado && (
              <div className="bg-red-900/20 border border-red-700 rounded-lg p-3 text-red-300 text-sm">
                <AlertCircle className="inline mr-2" size={16} />
                Límite superado
              </div>
            )}
            {proximoALimite && !superado && (
              <div className="bg-yellow-900/20 border border-yellow-700 rounded-lg p-3 text-yellow-300 text-sm">
                <AlertCircle className="inline mr-2" size={16} />
                Próximo al límite
              </div>
            )}
          </div>

          {/* Estadísticas */}
          <div className="space-y-3">
            <div>
              <p className="text-slate-400 text-xs mb-1">Clientes Registrados</p>
              <p className="text-2xl font-bold text-blue-400">{clientes?.length || 0}</p>
            </div>
            <div>
              <p className="text-slate-400 text-xs mb-1">Ventas Registradas</p>
              <p className="text-2xl font-bold text-green-400">{ventas?.length || 0}</p>
            </div>
            <div>
              <p className="text-slate-400 text-xs mb-1">Pagos Registrados</p>
              <p className="text-2xl font-bold text-purple-400">{pagos?.length || 0}</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Acciones de Backup */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Crear Backup */}
        <Card>
          <div className="text-center space-y-4">
            <div className="inline-block p-4 bg-blue-500/20 rounded-lg">
              <Download size={32} className="text-blue-400" />
            </div>
            <h3 className="text-lg font-bold text-white">Crear Backup Manual</h3>
            <p className="text-slate-400 text-sm">
              Descarga una copia completa de todos tus datos en formato Excel
            </p>
            <Button
              onClick={handleCrearBackup}
              variant="primary"
              loading={creandoBackup}
              disabled={creandoBackup}
              className="w-full"
            >
              {creandoBackup ? 'Creando...' : 'Crear Backup Ahora'}
            </Button>
          </div>
        </Card>

        {/* Cambiar Límite */}
        <Card>
          <div className="text-center space-y-4">
            <div className="inline-block p-4 bg-purple-500/20 rounded-lg">
              <HardDrive size={32} className="text-purple-400" />
            </div>
            <h3 className="text-lg font-bold text-white">Límite de Almacenamiento</h3>
            <p className="text-slate-400 text-sm">
              Configura el límite máximo de datos antes de alerta
            </p>
            <select
              value={limiteMB}
              onChange={(e) => handleCambiarLimite(parseInt(e.target.value))}
              className="w-full px-4 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
            >
              <option value={250}>250 MB</option>
              <option value={500}>500 MB (recomendado)</option>
              <option value={1000}>1 GB</option>
              <option value={2000}>2 GB</option>
              <option value={5000}>5 GB</option>
            </select>
          </div>
        </Card>

        {/* Información */}
        <Card>
          <div className="text-center space-y-4">
            <div className="inline-block p-4 bg-green-500/20 rounded-lg">
              <CheckCircle size={32} className="text-green-400" />
            </div>
            <h3 className="text-lg font-bold text-white">Sobre Backups</h3>
            <p className="text-slate-400 text-sm text-left">
              Los backups se almacenan en tu dispositivo como archivos Excel. Se recomienda hacer backup regularmente y guardarlos en un lugar seguro.
            </p>
          </div>
        </Card>
      </div>

      {/* Historial de Backups */}
      <Card title="Historial de Backups" noPadding>
        {historialBackups.length === 0 ? (
          <div className="p-6 text-center text-slate-400">
            <p>No hay backups registrados aún</p>
            <p className="text-sm mt-2">Los backups que crees aparecerán aquí</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-slate-700 bg-slate-900/50">
                  <tr>
                    <th className="px-6 py-4 text-left text-slate-300 font-medium">#</th>
                    <th className="px-6 py-4 text-left text-slate-300 font-medium">Fecha</th>
                    <th className="px-6 py-4 text-left text-slate-300 font-medium">Archivo</th>
                    <th className="px-6 py-4 text-right text-slate-300 font-medium">Tamaño</th>
                    <th className="px-6 py-4 text-center text-slate-300 font-medium">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700">
                  {historialBackups.reverse().map((backup, index) => (
                    <tr key={backup.id} className="hover:bg-slate-800/50 transition-colors">
                      <td className="px-6 py-4 text-slate-300">{historialBackups.length - index}</td>
                      <td className="px-6 py-4 text-slate-300">
                        {moment(backup.fecha).format('DD/MM/YYYY HH:mm')}
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-white font-medium truncate">{backup.nombreArchivo}</p>
                      </td>
                      <td className="px-6 py-4 text-right text-slate-400">
                        {backup.tamanio}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="px-3 py-1 bg-green-500/20 text-green-300 rounded-full text-xs font-medium">
                          ✓ Completado
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {historialBackups.length > 0 && (
              <div className="px-6 py-4 border-t border-slate-700 bg-slate-900/50">
                <Button
                  onClick={handleLimpiarHistorial}
                  variant="secondary"
                  size="sm"
                >
                  <Trash2 size={14} className="inline mr-2" />
                  Limpiar Historial
                </Button>
              </div>
            )}
          </>
        )}
      </Card>

      {/* Recomendaciones */}
      <Card title="Recomendaciones">
        <ul className="space-y-3 text-slate-300">
          <li className="flex gap-3">
            <span className="text-blue-400 font-bold">1.</span>
            <span>Crea un backup al menos una vez a la semana para evitar perder datos</span>
          </li>
          <li className="flex gap-3">
            <span className="text-blue-400 font-bold">2.</span>
            <span>Guarda los archivos de backup en múltiples lugares (pendrive, nube, disco externo)</span>
          </li>
          <li className="flex gap-3">
            <span className="text-blue-400 font-bold">3.</span>
            <span>Revisa el estado de almacenamiento regularmente</span>
          </li>
          <li className="flex gap-3">
            <span className="text-blue-400 font-bold">4.</span>
            <span>Si alcanzas el límite, crea un backup y considera archiver datos antiguos</span>
          </li>
          <li className="flex gap-3">
            <span className="text-blue-400 font-bold">5.</span>
            <span>Los backups se almacenan en tu dispositivo, no en un servidor externo</span>
          </li>
        </ul>
      </Card>
    </div>
  );
}
