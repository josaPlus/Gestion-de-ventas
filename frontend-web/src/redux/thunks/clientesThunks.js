import { clientesAPI } from '../../services/api';
import {
  setLoading,
  setError,
  setClientes,
  addCliente,
  updateCliente,
  deleteCliente,
  clearError
} from '../slices/clientes.slice';
import { addNotification } from '../slices/ui.slice';

export const fetchClientesThunk = () => async (dispatch) => {
  dispatch(setLoading(true));
  dispatch(clearError());
  try {
    const response = await clientesAPI.getAll();
    dispatch(setClientes(response.data.clientes));
  } catch (error) {
    const message = error.response?.data?.error || 'Error al cargar clientes';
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

export const fetchClienteByIdThunk = (id) => async (dispatch) => {
  dispatch(setLoading(true));
  try {
    const response = await clientesAPI.getById(id);
    return response.data.cliente;
  } catch (error) {
    const message = error.response?.data?.error || 'Error al cargar cliente';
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

export const createClienteThunk = (datos) => async (dispatch) => {
  dispatch(setLoading(true));
  dispatch(clearError());
  try {
    const response = await clientesAPI.create(datos);
    dispatch(addCliente(response.data.cliente));
    dispatch(addNotification({
      type: 'success',
      title: 'Cliente creado',
      message: `${datos.nombre} ha sido agregado`
    }));
    return true;
  } catch (error) {
    const message = error.response?.data?.error || 'Error al crear cliente';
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

export const updateClienteThunk = (id, datos) => async (dispatch) => {
  dispatch(setLoading(true));
  dispatch(clearError());
  try {
    const response = await clientesAPI.update(id, datos);
    dispatch(updateCliente(response.data.cliente));
    dispatch(addNotification({
      type: 'success',
      title: 'Cliente actualizado',
      message: 'Los cambios han sido guardados'
    }));
    return true;
  } catch (error) {
    const message = error.response?.data?.error || 'Error al actualizar cliente';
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

export const deleteClienteThunk = (id, nombre) => async (dispatch) => {
  dispatch(setLoading(true));
  try {
    await clientesAPI.delete(id);
    dispatch(deleteCliente(id));
    dispatch(addNotification({
      type: 'success',
      title: 'Cliente eliminado',
      message: `${nombre} ha sido eliminado`
    }));
    return true;
  } catch (error) {
    const message = error.response?.data?.error || 'Error al eliminar cliente';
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
