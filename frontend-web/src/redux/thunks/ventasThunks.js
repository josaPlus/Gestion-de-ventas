import { ventasAPI } from '../../services/api';
import {
  setLoading,
  setError,
  setVentas,
  addVenta,
  updateVenta,
  deleteVenta,
  setProximoNumeroNota,
  setFiltros,
  clearError
} from '../slices/ventas.slice';
import { addNotification } from '../slices/ui.slice';

export const fetchProximoNumeroThunk = () => async (dispatch) => {
  try {
    const response = await ventasAPI.getProximoNumero();
    dispatch(setProximoNumeroNota(response.data.proximoNumero));
    return response.data.proximoNumero;
  } catch (error) {
    console.error('Error al obtener próximo número:', error);
    dispatch(setProximoNumeroNota(1));
    return 1;
  }
};

export const fetchVentasThunk = (filtros = {}) => async (dispatch) => {
  dispatch(setLoading(true));
  dispatch(clearError());
  try {
    const response = await ventasAPI.getAll(filtros);
    dispatch(setVentas(response.data.notas));
    dispatch(setFiltros(filtros));
  } catch (error) {
    const message = error.response?.data?.error || 'Error al cargar ventas';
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

export const fetchVentaByIdThunk = (id) => async (dispatch) => {
  dispatch(setLoading(true));
  try {
    const response = await ventasAPI.getById(id);
    return response.data.nota;
  } catch (error) {
    const message = error.response?.data?.error || 'Error al cargar venta';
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

export const createVentaThunk = (datos) => async (dispatch) => {
  dispatch(setLoading(true));
  dispatch(clearError());
  try {
    const response = await ventasAPI.create(datos);
    dispatch(addVenta(response.data.nota));
    dispatch(addNotification({
      type: 'success',
      title: 'Venta registrada',
      message: `Nota #${response.data.nota.numero_nota} creada exitosamente`
    }));
    return response.data.nota;
  } catch (error) {
    const message = error.response?.data?.error || 'Error al crear venta';
    dispatch(setError(message));
    dispatch(addNotification({
      type: 'error',
      title: 'Error',
      message
    }));
    return null;
  } finally {
    dispatch(setLoading(false));
  }
};

export const updateVentaThunk = (id, datos) => async (dispatch) => {
  dispatch(setLoading(true));
  dispatch(clearError());
  try {
    const response = await ventasAPI.update(id, datos);
    dispatch(updateVenta(response.data.nota));
    dispatch(addNotification({
      type: 'success',
      title: 'Venta actualizada',
      message: 'Los cambios han sido guardados'
    }));
    return true;
  } catch (error) {
    const message = error.response?.data?.error || 'Error al actualizar venta';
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

export const deleteVentaThunk = (id, numeroNota) => async (dispatch) => {
  dispatch(setLoading(true));
  try {
    await ventasAPI.delete(id);
    dispatch(deleteVenta(id));
    dispatch(addNotification({
      type: 'success',
      title: 'Venta eliminada',
      message: `Nota #${numeroNota} ha sido eliminada`
    }));
    return true;
  } catch (error) {
    const message = error.response?.data?.error || 'Error al eliminar venta';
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
