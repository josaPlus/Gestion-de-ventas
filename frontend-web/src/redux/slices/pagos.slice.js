import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  pagos: [],
  saldosPendientes: [],
  loading: false,
  error: null,
  filtros: {
    clienteId: null,
    desde: null,
    hasta: null
  }
};

const pagosSlice = createSlice({
  name: 'pagos',
  initialState,
  reducers: {
    setLoading(state, action) {
      state.loading = action.payload;
    },
    setError(state, action) {
      state.error = action.payload;
    },
    setPagos(state, action) {
      state.pagos = action.payload;
      state.loading = false;
      state.error = null;
    },
    addPago(state, action) {
      state.pagos.unshift(action.payload);
    },
    setSaldosPendientes(state, action) {
      state.saldosPendientes = action.payload;
    },
    setFiltros(state, action) {
      state.filtros = { ...state.filtros, ...action.payload };
    },
    clearError(state) {
      state.error = null;
    },
    reset(state) {
      state.pagos = [];
      state.saldosPendientes = [];
      state.loading = false;
      state.error = null;
      state.filtros = {
        clienteId: null,
        desde: null,
        hasta: null
      };
    }
  }
});

export const {
  setLoading,
  setError,
  setPagos,
  addPago,
  setSaldosPendientes,
  setFiltros,
  clearError,
  reset
} = pagosSlice.actions;

export default pagosSlice.reducer;
