import { pagosAPI } from '../../services/api';
import {
  setLoading,
  setError,
  setPagos,
  addPago,
  setSaldosPendientes,
  clearError
} from '../slices/pagos.slice';
import { addNotification } from '../slices/ui.slice';

export const fetchPagosThunk = (filtros = {}) => async (dispatch) => {
  dispatch(setLoading(true));
  dispatch(clearError());
  try {
    const response = await pagosAPI.getAll(filtros);
    dispatch(setPagos(response.data.pagos));
  } catch (error) {
    const message = error.response?.data?.error || 'Error al cargar pagos';
    dispatch(setError(message));
    dispatch(addNotification({
      type: 'error',
      title: 'Error',
      message
    }));
  } finally {
    dispatch(setLoading(false));
  }
};

export const fetchSaldosPendientesThunk = (clienteId = null) => async (dispatch) => {
  dispatch(setLoading(true));
  dispatch(clearError());
  try {
    const response = await pagosAPI.getSaldoPendiente(clienteId);
    dispatch(setSaldosPendientes(response.data.saldos));
  } catch (error) {
    const message = error.response?.data?.error || 'Error al cargar saldos';
    dispatch(setError(message));
    dispatch(addNotification({
      type: 'error',
      title: 'Error',
      message
    }));
  } finally {
    dispatch(setLoading(false));
  }
};

export const registrarPagoThunk = (datos) => async (dispatch) => {
  dispatch(setLoading(true));
  dispatch(clearError());
  try {
    const response = await pagosAPI.registrar(datos);
    dispatch(addPago(response.data.pago));
    dispatch(addNotification({
      type: 'success',
      title: 'Pago registrado',
      message: `Pago de $${datos.montoPagado} registrado exitosamente`
    }));
    // Recargar saldos después de registrar pago
    dispatch(fetchSaldosPendientesThunk());
    return true;
  } catch (error) {
    const message = error.response?.data?.error || 'Error al registrar pago';
    dispatch(setError(message));
    dispatch(addNotification({
      type: 'error',
      title: 'Error',
      message
    }));
    return false;
  } finally {
    dispatch(setLoading(false));
  }
};
