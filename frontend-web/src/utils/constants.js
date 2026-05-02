// Tipos de Hilo disponibles
export const TIPOS_HILO = [
  { id: 'numero_20', label: 'Número 20' },
  { id: 'numero_30', label: 'Número 30' },
  { id: 'numero_40', label: 'Número 40' },
  { id: 'numero_60', label: 'Número 60' },
  { id: 'numero_100', label: 'Número 100' },
  { id: 'pabilo', label: 'Pabilo' },
  { id: 'especial', label: 'Especial' }
];

// Estados de pago
export const ESTADOS_PAGO = [
  { id: 'pagado', label: 'Pagado', color: 'success' },
  { id: 'no_pagado', label: 'No Pagado', color: 'danger' },
  { id: 'pendiente_de_completar', label: 'Pendiente', color: 'warning' }
];

// Métodos de pago
export const METODOS_PAGO = [
  { id: 'efectivo', label: 'Efectivo' },
  { id: 'deposito', label: 'Depósito' },
  { id: 'otro', label: 'Otro' }
];

export const getEstadoPagoLabel = (estado) => {
  return ESTADOS_PAGO.find(e => e.id === estado)?.label || estado;
};

export const getEstadoPagoColor = (estado) => {
  return ESTADOS_PAGO.find(e => e.id === estado)?.color || 'info';
};

export const getTipoHiloLabel = (tipo) => {
  return TIPOS_HILO.find(t => t.id === tipo)?.label || tipo;
};
