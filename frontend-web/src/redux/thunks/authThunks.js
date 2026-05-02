import { authAPI } from '../../services/api';
import { loginSuccess, registerSuccess, logout, setLoading } from '../slices/auth.slice';
import { reset as resetClientes } from '../slices/clientes.slice';
import { reset as resetVentas } from '../slices/ventas.slice';
import { reset as resetPagos } from '../slices/pagos.slice';
import { addNotification } from '../slices/ui.slice';

export const loginThunk = (username, password) => async (dispatch) => {
  dispatch(setLoading(true));
  try {
    const response = await authAPI.login(username, password);
    dispatch(loginSuccess(response.data));
    dispatch(addNotification({
      type: 'success',
      title: '¡Bienvenido!',
      message: `Sesión iniciada como ${response.data.user.username}`
    }));
  } catch (error) {
    const message = error.response?.data?.error || 'Error al iniciar sesión';
    dispatch(addNotification({
      type: 'error',
      title: 'Error',
      message
    }));
  } finally {
    dispatch(setLoading(false));
  }
};

export const registerThunk = (username, password, email) => async (dispatch) => {
  dispatch(setLoading(true));
  try {
    const response = await authAPI.register(username, password, email);
    dispatch(registerSuccess(response.data));
    dispatch(addNotification({
      type: 'success',
      title: 'Cuenta creada',
      message: `Bienvenido ${response.data.user.username}`
    }));
  } catch (error) {
    const message = error.response?.data?.error || 'Error al crear cuenta';
    dispatch(addNotification({
      type: 'error',
      title: 'Error',
      message
    }));
  } finally {
    dispatch(setLoading(false));
  }
};

export const logoutThunk = () => (dispatch) => {
  dispatch(logout());
  // Limpiar datos de todos los slices
  dispatch(resetClientes());
  dispatch(resetVentas());
  dispatch(resetPagos());
  dispatch(addNotification({
    type: 'info',
    title: 'Sesión cerrada',
    message: 'Has cerrado sesión exitosamente'
  }));
};
