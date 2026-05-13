import * as XLSX from 'xlsx';
import moment from 'moment';

/**
 * Calcula el tamaño total de datos en el navegador (localStorage aproximado)
 * @returns {number} - Tamaño en bytes
 */
export function calcularTamanioDatos() {
  let total = 0;

  // Calcular localStorage
  for (let key in localStorage) {
    if (localStorage.hasOwnProperty(key)) {
      total += localStorage[key].length + key.length;
    }
  }

  return total; // En bytes
}

/**
 * Convierte bytes a formato legible
 * @param {number} bytes - Tamaño en bytes
 * @returns {string} - Tamaño formateado
 */
export function formatearTamano(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Comprueba si se ha alcanzado el límite de almacenamiento
 * @param {number} limiteMB - Límite en MB
 * @returns {boolean} - True si se ha superado el límite
 */
export function haSuperadoLimite(limiteMB = 500) {
  const tamanio = calcularTamanioDatos();
  const limiteBytes = limiteMB * 1024 * 1024;
  return tamanio >= limiteBytes;
}

/**
 * Calcula el porcentaje de almacenamiento usado
 * @param {number} limiteMB - Límite en MB
 * @returns {number} - Porcentaje (0-100)
 */
export function calcularPorcentajeUso(limiteMB = 500) {
  const tamanio = calcularTamanioDatos();
  const limiteBytes = limiteMB * 1024 * 1024;
  return Math.round((tamanio / limiteBytes) * 100);
}

/**
 * Obtiene información del estado de almacenamiento
 * @param {number} limiteMB - Límite en MB
 * @returns {Object} - Objeto con información del almacenamiento
 */
export function obtenerEstadoAlmacenamiento(limiteMB = 500) {
  const tamanio = calcularTamanioDatos();
  const porcentaje = calcularPorcentajeUso(limiteMB);
  const superado = haSuperadoLimite(limiteMB);

  return {
    tamanioActual: tamanio,
    tamanioFormateado: formatearTamano(tamanio),
    limiteMB,
    limiteBytes: limiteMB * 1024 * 1024,
    porcentajeUso: porcentaje,
    superado,
    proximoALimite: porcentaje >= 80 // Alerta cuando llega al 80%
  };
}

/**
 * Crea un backup completo exportando todos los datos a Excel
 * @param {Object} datos - Objeto con arrays: clientes, ventas, pagos
 * @returns {void} - Descarga el archivo
 */
export function crearBackupCompleto(datos) {
  const wb = XLSX.utils.book_new();

  // ========== HOJA 1: CLIENTES ==========
  if (datos.clientes && datos.clientes.length > 0) {
    const clientesData = datos.clientes.map(c => ({
      ID: c.id,
      Nombre: c.nombre,
      Teléfono: c.telefono,
      Domicilio: c.domicilio,
      Ciudad: c.ciudad,
      'Descuento Personalizado (%)': c.descuento_personalizado || 0,
      Activo: c.activo ? 'Sí' : 'No',
      'Fecha Creación': c.fecha_creacion ? moment(c.fecha_creacion).format('DD/MM/YYYY') : ''
    }));

    const wsClientes = XLSX.utils.json_to_sheet(clientesData);
    wsClientes['!cols'] = [
      { wch: 5 },
      { wch: 20 },
      { wch: 15 },
      { wch: 25 },
      { wch: 15 },
      { wch: 18 },
      { wch: 10 },
      { wch: 15 }
    ];

    // Estilo de encabezado
    const range = XLSX.utils.decode_range(wsClientes['!ref']);
    for (let C = range.s.c; C <= range.e.c; ++C) {
      const address = XLSX.utils.encode_col(C) + '1';
      if (!wsClientes[address]) continue;
      wsClientes[address].s = {
        fill: { fgColor: { rgb: 'FF4472C4' } },
        font: { bold: true, color: { rgb: 'FFFFFFFF' } },
        alignment: { horizontal: 'center', vertical: 'center' }
      };
    }

    XLSX.utils.book_append_sheet(wb, wsClientes, 'Clientes');
  }

  // ========== HOJA 2: VENTAS ==========
  if (datos.ventas && datos.ventas.length > 0) {
    const ventasData = datos.ventas.map(v => ({
      'Nota #': v.numero_nota,
      Fecha: moment(v.fecha_venta).format('DD/MM/YYYY'),
      Cliente: v.cliente_id,
      'Monto Total': v.monto_final,
      Descuento: v.descuento_total || 0,
      'Estado Pago': v.estado_pago,
      'Método Pago': v.metodo_pago || '',
      Notas: v.notas || ''
    }));

    const wsVentas = XLSX.utils.json_to_sheet(ventasData);
    wsVentas['!cols'] = [
      { wch: 10 },
      { wch: 12 },
      { wch: 8 },
      { wch: 12 },
      { wch: 12 },
      { wch: 15 },
      { wch: 18 },
      { wch: 20 }
    ];

    // Estilo de encabezado
    const range = XLSX.utils.decode_range(wsVentas['!ref']);
    for (let C = range.s.c; C <= range.e.c; ++C) {
      const address = XLSX.utils.encode_col(C) + '1';
      if (!wsVentas[address]) continue;
      wsVentas[address].s = {
        fill: { fgColor: { rgb: 'FF4472C4' } },
        font: { bold: true, color: { rgb: 'FFFFFFFF' } },
        alignment: { horizontal: 'center', vertical: 'center' }
      };
    }

    XLSX.utils.book_append_sheet(wb, wsVentas, 'Ventas');
  }

  // ========== HOJA 3: PAGOS ==========
  if (datos.pagos && datos.pagos.length > 0) {
    const pagosData = datos.pagos.map(p => ({
      ID: p.id,
      'Nota ID': p.nota_id,
      'Monto Pagado': p.monto_pagado,
      'Método Pago': p.metodo_pago || '',
      Referencia: p.referencia || '',
      Fecha: moment(p.fecha_pago).format('DD/MM/YYYY'),
      Notas: p.notas || ''
    }));

    const wsPagos = XLSX.utils.json_to_sheet(pagosData);
    wsPagos['!cols'] = [
      { wch: 8 },
      { wch: 10 },
      { wch: 12 },
      { wch: 15 },
      { wch: 20 },
      { wch: 12 },
      { wch: 20 }
    ];

    // Estilo de encabezado
    const range = XLSX.utils.decode_range(wsPagos['!ref']);
    for (let C = range.s.c; C <= range.e.c; ++C) {
      const address = XLSX.utils.encode_col(C) + '1';
      if (!wsPagos[address]) continue;
      wsPagos[address].s = {
        fill: { fgColor: { rgb: 'FF4472C4' } },
        font: { bold: true, color: { rgb: 'FFFFFFFF' } },
        alignment: { horizontal: 'center', vertical: 'center' }
      };
    }

    XLSX.utils.book_append_sheet(wb, wsPagos, 'Pagos');
  }

  // ========== HOJA 4: RESUMEN ==========
  const wsResumen = XLSX.utils.aoa_to_sheet([
    ['RESUMEN DE BACKUP'],
    [],
    ['Fecha de Generación:', moment().format('DD/MM/YYYY HH:mm:ss')],
    [],
    ['ESTADÍSTICAS DE DATOS:'],
    ['Total de Clientes:', datos.clientes ? datos.clientes.length : 0],
    ['Total de Ventas:', datos.ventas ? datos.ventas.length : 0],
    ['Total de Pagos:', datos.pagos ? datos.pagos.length : 0],
    [],
    ['CÁLCULOS RÁPIDOS:'],
    [
      'Total Vendido:',
      datos.ventas ? `$${datos.ventas.reduce((sum, v) => sum + (v.monto_final || 0), 0).toFixed(2)}` : '$0.00'
    ],
    [
      'Total Descuentos:',
      datos.ventas ? `$${datos.ventas.reduce((sum, v) => sum + (v.descuento_total || 0), 0).toFixed(2)}` : '$0.00'
    ],
    [
      'Total Pagado:',
      datos.pagos ? `$${datos.pagos.reduce((sum, p) => sum + (p.monto_pagado || 0), 0).toFixed(2)}` : '$0.00'
    ]
  ]);

  wsResumen['!cols'] = [{ wch: 30 }, { wch: 20 }];

  // Estilo
  wsResumen['A1'].s = {
    fill: { fgColor: { rgb: 'FF4472C4' } },
    font: { bold: true, size: 14, color: { rgb: 'FFFFFFFF' } }
  };

  XLSX.utils.book_append_sheet(wb, wsResumen, 'Resumen');

  // Descargar
  const nombreArchivo = `Backup_Completo_${moment().format('YYYY-MM-DD_HHmmss')}.xlsx`;
  XLSX.writeFile(wb, nombreArchivo);

  // Guardar registro de backup
  guardarRegistroBackup(nombreArchivo);
}

/**
 * Guarda el registro de backup en localStorage
 * @param {string} nombreArchivo - Nombre del archivo de backup
 * @returns {void}
 */
export function guardarRegistroBackup(nombreArchivo) {
  const registros = JSON.parse(localStorage.getItem('backupRegistros') || '[]');

  registros.push({
    id: Date.now(),
    nombreArchivo,
    fecha: moment().toISOString(),
    tamanio: formatearTamano(calcularTamanioDatos()),
    estado: 'completado'
  });

  // Mantener solo los últimos 10 backups
  if (registros.length > 10) {
    registros.shift();
  }

  localStorage.setItem('backupRegistros', JSON.stringify(registros));
}

/**
 * Obtiene el historial de backups
 * @returns {Array} - Array de registros de backup
 */
export function obtenerHistorialBackups() {
  return JSON.parse(localStorage.getItem('backupRegistros') || '[]');
}

/**
 * Obtiene la fecha del último backup
 * @returns {string|null} - Fecha formateada o null si no hay backups
 */
export function obtenerFechaUltimoBackup() {
  const registros = obtenerHistorialBackups();
  if (registros.length === 0) return null;

  const ultimoBackup = registros[registros.length - 1];
  return moment(ultimoBackup.fecha).format('DD/MM/YYYY HH:mm');
}

/**
 * Limpia el historial de backups
 * @returns {void}
 */
export function limpiarHistorialBackups() {
  localStorage.removeItem('backupRegistros');
}
