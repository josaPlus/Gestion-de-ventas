import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  clientes: [],
  selectedCliente: null,
  loading: false,
  error: null,
  filtro: ''
};

const clientesSlice = createSlice({
  name: 'clientes',
  initialState,
  reducers: {
    setLoading(state, action) {
      state.loading = action.payload;
    },
    setError(state, action) {
      state.error = action.payload;
    },
    setClientes(state, action) {
      state.clientes = action.payload;
      state.loading = false;
      state.error = null;
    },
    addCliente(state, action) {
      state.clientes.push(action.payload);
    },
    updateCliente(state, action) {
      const index = state.clientes.findIndex(c => c.id === action.payload.id);
      if (index !== -1) {
        state.clientes[index] = action.payload;
      }
    },
    deleteCliente(state, action) {
      state.clientes = state.clientes.filter(c => c.id !== action.payload);
    },
    setSelectedCliente(state, action) {
      state.selectedCliente = action.payload;
    },
    setFiltro(state, action) {
      state.filtro = action.payload;
    },
    clearError(state) {
      state.error = null;
    },
    reset(state) {
      state.clientes = [];
      state.selectedCliente = null;
      state.loading = false;
      state.error = null;
      state.filtro = '';
    }
  }
});

export const {
  setLoading,
  setError,
  setClientes,
  addCliente,
  updateCliente,
  deleteCliente,
  setSelectedCliente,
  setFiltro,
  clearError,
  reset
} = clientesSlice.actions;

export default clientesSlice.reducer;
