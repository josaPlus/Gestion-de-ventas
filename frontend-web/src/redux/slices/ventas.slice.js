import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  ventas: [],
  selectedVenta: null,
  loading: false,
  error: null,
  proximoNumeroNota: 1,
  filtros: {
    clienteId: null,
    estadoPago: null,
    desde: null,
    hasta: null
  }
};

const ventasSlice = createSlice({
  name: 'ventas',
  initialState,
  reducers: {
    setLoading(state, action) {
      state.loading = action.payload;
    },
    setError(state, action) {
      state.error = action.payload;
    },
    setVentas(state, action) {
      state.ventas = action.payload;
      state.loading = false;
      state.error = null;
    },
    addVenta(state, action) {
      state.ventas.unshift(action.payload);
    },
    updateVenta(state, action) {
      const index = state.ventas.findIndex(v => v.id === action.payload.id);
      if (index !== -1) {
        state.ventas[index] = action.payload;
      }
    },
    deleteVenta(state, action) {
      state.ventas = state.ventas.filter(v => v.id !== action.payload);
    },
    setSelectedVenta(state, action) {
      state.selectedVenta = action.payload;
    },
    setProximoNumeroNota(state, action) {
      state.proximoNumeroNota = action.payload;
    },
    setFiltros(state, action) {
      state.filtros = { ...state.filtros, ...action.payload };
    },
    clearError(state) {
      state.error = null;
    },
    reset(state) {
      state.ventas = [];
      state.selectedVenta = null;
      state.loading = false;
      state.error = null;
      state.proximoNumeroNota = 1;
      state.filtros = {
        clienteId: null,
        estadoPago: null,
        desde: null,
        hasta: null
      };
    }
  }
});

export const {
  setLoading,
  setError,
  setVentas,
  addVenta,
  updateVenta,
  deleteVenta,
  setSelectedVenta,
  setProximoNumeroNota,
  setFiltros,
  clearError,
  reset
} = ventasSlice.actions;

export default ventasSlice.reducer;
