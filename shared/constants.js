// Tipos de productos (Piñas de Hilo)
export const TIPOS_HILO = {
  numero_20: { label: '#20', valor: 'numero_20' },
  numero_30: { label: '#30', valor: 'numero_30' },
  numero_40: { label: '#40', valor: 'numero_40' },
  numero_60: { label: '#60', valor: 'numero_60' },
  numero_100: { label: '#100', valor: 'numero_100' },
  pabilo: { label: 'Pabilo', valor: 'pabilo' },
  especial: { label: 'Especial', valor: 'especial' }
};

// Estados de pago
export const ESTADOS_PAGO = {
  PAGADO: 'pagado',
  NO_PAGADO: 'no_pagado',
  PENDIENTE: 'pendiente_de_completar'
};

export const ESTADOS_PAGO_LABELS = {
  'pagado': 'Pagado',
  'no_pagado': 'No Pagado',
  'pendiente_de_completar': 'Pendiente de Completar'
};

// Métodos de pago
export const METODOS_PAGO = {
  EFECTIVO: 'efectivo',
  DEPOSITO: 'deposito',
  OTRO: 'otro'
};

export const METODOS_PAGO_LABELS = {
  'efectivo': 'Efectivo',
  'deposito': 'Depósito',
  'otro': 'Otro'
};

// Estados de cliente
export const ESTADOS_CLIENTE = {
  ACTIVO: 'activo',
  INACTIVO: 'inactivo'
};

// Rangos de reportes
export const RANGOS_TIEMPO = {
  ULTIMOS_7_DIAS: '7',
  ULTIMOS_30_DIAS: '30',
  ULTIMOS_90_DIAS: '90',
  ESTE_AÑO: 'year'
};
