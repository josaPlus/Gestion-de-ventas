import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  modalOpen: false,
  modalType: null,
  modalData: null,
  notifications: [],
  sidebarOpen: true
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    openModal(state, action) {
      state.modalOpen = true;
      state.modalType = action.payload.type;
      state.modalData = action.payload.data || null;
    },
    closeModal(state) {
      state.modalOpen = false;
      state.modalType = null;
      state.modalData = null;
    },
    addNotification(state, action) {
      const id = Date.now();
      state.notifications.push({
        id,
        ...action.payload
      });
      // Auto-remove después de 4 segundos
      setTimeout(() => {
        state.notifications = state.notifications.filter(n => n.id !== id);
      }, 4000);
    },
    removeNotification(state, action) {
      state.notifications = state.notifications.filter(n => n.id !== action.payload);
    },
    toggleSidebar(state) {
      state.sidebarOpen = !state.sidebarOpen;
    }
  }
});

export const { openModal, closeModal, addNotification, removeNotification, toggleSidebar } = uiSlice.actions;
export default uiSlice.reducer;
