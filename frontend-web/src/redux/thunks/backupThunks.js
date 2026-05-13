import { crearBackupCompleto, obtenerEstadoAlmacenamiento, obtenerHistorialBackups } from '../../utils/backupManager';
import { addNotification } from '../slices/ui.slice';

/**
 * Thunk para crear un backup manual
 * @param {Object} datos - Datos a respaldar (clientes, ventas, pagos)
 */
export const crearBackupManualThunk = (datos) => async (dispatch) => {
  try {
    crearBackupCompleto(datos);
    dispatch(addNotification({
      type: 'success',
      title: 'Éxito',
      message: 'Backup creado exitosamente. Descargado a tu dispositivo.'
    }));
    return true;
  } catch (error) {
    console.error('Error creando backup:', error);
    dispatch(addNotification({
      type: 'error',
      title: 'Error',
      message: 'Error al crear el backup'
    }));
    return false;
  }
};

/**
 * Thunk para verificar el estado de almacenamiento
 */
export const verificarAlmacenamientoThunk = (limiteMB = 500) => async (dispatch, getState) => {
  try {
    const estado = obtenerEstadoAlmacenamiento(limiteMB);

    // Si supera el límite, notificar
    if (estado.superado) {
      dispatch(addNotification({
        type: 'error',
        title: 'Almacenamiento Crítico',
        message: `Has superado el límite de ${limiteMB}MB. Realiza un backup urgentemente.`
      }));
    } else if (estado.proximoALimite) {
      // Si está próximo (80%), advertencia
      dispatch(addNotification({
        type: 'warning',
        title: 'Almacenamiento Casi Lleno',
        message: `Estás usando el ${estado.porcentajeUso}% de tu límite. Considera hacer un backup.`
      }));
    }

    return estado;
  } catch (error) {
    console.error('Error verificando almacenamiento:', error);
    return null;
  }
};

/**
 * Thunk para obtener el historial de backups
 */
export const obtenerHistorialBackupsThunk = () => async (dispatch) => {
  try {
    const historial = obtenerHistorialBackups();
    return historial;
  } catch (error) {
    console.error('Error obteniendo historial de backups:', error);
    return [];
  }
};
