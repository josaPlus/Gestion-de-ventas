import { reportesAPI } from '../../services/api';
import { addNotification } from '../slices/ui.slice';

export const fetchReportePorClienteThunk = (clienteId) => async (dispatch) => {
  try {
    const response = await reportesAPI.porCliente(clienteId);
    return response.data;
  } catch (error) {
    const message = error.response?.data?.error || 'Error al cargar reporte';
    dispatch(addNotification({
      type: 'error',
      title: 'Error',
      message
    }));
    return null;
  }
};

export const fetchReportePorPeriodoThunk = (desde, hasta) => async (dispatch) => {
  try {
    const response = await reportesAPI.porPeriodo(desde, hasta);
    return response.data;
  } catch (error) {
    const message = error.response?.data?.error || 'Error al cargar reporte';
    dispatch(addNotification({
      type: 'error',
      title: 'Error',
      message
    }));
    return null;
  }
};

export const fetchReporteProductosVendidosThunk = () => async (dispatch) => {
  try {
    const response = await reportesAPI.productosVendidos();
    return response.data;
  } catch (error) {
    const message = error.response?.data?.error || 'Error al cargar reporte';
    dispatch(addNotification({
      type: 'error',
      title: 'Error',
      message
    }));
    return null;
  }
};

export const fetchReporteTendenciaThunk = (periodo = '30') => async (dispatch) => {
  try {
    const response = await reportesAPI.tendencia(periodo);
    return response.data;
  } catch (error) {
    const message = error.response?.data?.error || 'Error al cargar reporte';
    dispatch(addNotification({
      type: 'error',
      title: 'Error',
      message
    }));
    return null;
  }
};
