export function validateUsername(username) {
  if (!username || typeof username !== 'string') return false;
  if (username.length < 3 || username.length > 20) return false;
  return /^[a-zA-Z0-9_]+$/.test(username);
}

export function validatePassword(password) {
  return password && password.length >= 6;
}

export function validateEmail(email) {
  if (!email) return true; // email es opcional
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function validateClienteNombre(nombre) {
  return nombre && typeof nombre === 'string' && nombre.length > 0 && nombre.length <= 100;
}

export function validateTelefono(telefono) {
  if (!telefono) return true; // opcional
  return /^[0-9\s\-\+\(\)]{7,}$/.test(telefono);
}

export function validateCantidad(cantidad) {
  const num = parseFloat(cantidad);
  return !isNaN(num) && num > 0;
}

export function validatePrecio(precio) {
  const num = parseFloat(precio);
  return !isNaN(num) && num >= 0;
}

export function validateDescuento(descuento) {
  const num = parseFloat(descuento);
  return !isNaN(num) && num >= 0 && num <= 100;
}

export function validateEstadoPago(estado) {
  return ['pagado', 'no_pagado', 'pendiente_de_completar'].includes(estado);
}

export function validateMetodoPago(metodo) {
  return ['efectivo', 'deposito', 'otro'].includes(metodo);
}

export function validateTipoHilo(tipo) {
  return ['numero_20', 'numero_30', 'numero_40', 'numero_60', 'numero_100', 'pabilo', 'especial'].includes(tipo);
}
