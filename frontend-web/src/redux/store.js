import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/auth.slice';
import clientesReducer from './slices/clientes.slice';
import ventasReducer from './slices/ventas.slice';
import pagosReducer from './slices/pagos.slice';
import uiReducer from './slices/ui.slice';

const store = configureStore({
  reducer: {
    auth: authReducer,
    clientes: clientesReducer,
    ventas: ventasReducer,
    pagos: pagosReducer,
    ui: uiReducer
  }
});

export default store;
