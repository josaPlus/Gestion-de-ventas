import * as XLSX from 'xlsx';
import moment from 'moment';

/**
 * Exporta historial de ventas a Excel
 * @param {Array} ventas - Array de notas de remisión con detalles
 * @param {String} nombreArchivo - Nombre del archivo a descargar
 */
export const exportarVentas = (ventas, nombreArchivo = 'Ventas_Historial') => {
  try {
    // Preparar datos para Excel
    const datosVentas = ventas.map(venta => ({
      'Nota #': venta.numero_nota,
      'Fecha': moment(venta.fecha_venta).format('DD/MM/YYYY'),
      'Cliente': venta.cliente_nombre || 'N/A',
      'Subtotal': `$${parseFloat(venta.monto_total || 0).toFixed(2)}`,
      'Descuento': `$${parseFloat(venta.descuento_aplicado || 0).toFixed(2)}`,
      'Total': `$${parseFloat(venta.monto_final || 0).toFixed(2)}`,
      'Estado Pago': venta.estado_pago,
      'Método Pago': venta.metodo_pago || 'N/A',
      'Notas': venta.notas || ''
    }));

    // Crear workbook
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(datosVentas);

    // Ajustar ancho de columnas
    ws['!cols'] = [
      { wch: 10 },
      { wch: 12 },
      { wch: 20 },
      { wch: 12 },
      { wch: 12 },
      { wch: 12 },
      { wch: 15 },
      { wch: 15 },
      { wch: 20 }
    ];

    XLSX.utils.book_append_sheet(wb, ws, 'Ventas');
    XLSX.writeFile(wb, `${nombreArchivo}_${moment().format('YYYY-MM-DD')}.xlsx`);

    return true;
  } catch (error) {
    console.error('Error al exportar ventas:', error);
    throw error;
  }
};

/**
 * Exporta lista de clientes a Excel
 * @param {Array} clientes - Array de clientes
 * @param {String} nombreArchivo - Nombre del archivo a descargar
 */
export const exportarClientes = (clientes, nombreArchivo = 'Clientes') => {
  try {
    const datosClientes = clientes.map(cliente => ({
      'Nombre': cliente.nombre,
      'Teléfono': cliente.telefono || 'N/A',
      'Domicilio': cliente.domicilio || 'N/A',
      'Ciudad': cliente.ciudad || 'N/A',
      'Total Ventas': cliente.total_ventas || 0,
      'Por Cobrar': `$${parseFloat(cliente.saldo_pendiente || 0).toFixed(2)}`,
      'Estado': cliente.estado_cliente || 'activo',
      'Descuento Personalizado': `${cliente.descuento_personalizado || 0}%`
    }));

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(datosClientes);

    ws['!cols'] = [
      { wch: 20 },
      { wch: 15 },
      { wch: 25 },
      { wch: 15 },
      { wch: 12 },
      { wch: 12 },
      { wch: 12 },
      { wch: 18 }
    ];

    XLSX.utils.book_append_sheet(wb, ws, 'Clientes');
    XLSX.writeFile(wb, `${nombreArchivo}_${moment().format('YYYY-MM-DD')}.xlsx`);

    return true;
  } catch (error) {
    console.error('Error al exportar clientes:', error);
    throw error;
  }
};

/**
 * Exporta registro de pagos a Excel
 * @param {Array} pagos - Array de pagos realizados
 * @param {String} nombreArchivo - Nombre del archivo a descargar
 */
export const exportarPagos = (pagos, nombreArchivo = 'Pagos_Realizados') => {
  try {
    const datosPagos = pagos.map(pago => ({
      'Nota #': pago.numero_nota,
      'Cliente': pago.cliente_nombre || 'N/A',
      'Monto Pagado': `$${parseFloat(pago.monto_pagado || 0).toFixed(2)}`,
      'Método': pago.metodo_pago || 'N/A',
      'Referencia': pago.referencia || 'N/A',
      'Fecha Pago': moment(pago.fecha_pago).format('DD/MM/YYYY'),
      'Notas': pago.notas || ''
    }));

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(datosPagos);

    ws['!cols'] = [
      { wch: 10 },
      { wch: 20 },
      { wch: 12 },
      { wch: 15 },
      { wch: 15 },
      { wch: 12 },
      { wch: 20 }
    ];

    XLSX.utils.book_append_sheet(wb, ws, 'Pagos');
    XLSX.writeFile(wb, `${nombreArchivo}_${moment().format('YYYY-MM-DD')}.xlsx`);

    return true;
  } catch (error) {
    console.error('Error al exportar pagos:', error);
    throw error;
  }
};

/**
 * Exporta reportes resumen a Excel
 * @param {Object} reportes - Objeto con diferentes tipos de reportes
 * @param {String} nombreArchivo - Nombre del archivo a descargar
 */
export const exportarReportes = (reportes, nombreArchivo = 'Reportes') => {
  try {
    const wb = XLSX.utils.book_new();

    // Hoja 1: Resumen General
    const resumen = [
      { Métrica: 'Total Vendido', Valor: `$${parseFloat(reportes.totalVendido || 0).toFixed(2)}` },
      { Métrica: 'Total Pagado', Valor: `$${parseFloat(reportes.totalPagado || 0).toFixed(2)}` },
      { Métrica: 'Total Pendiente', Valor: `$${parseFloat(reportes.totalPendiente || 0).toFixed(2)}` },
      { Métrica: 'Total Clientes', Valor: reportes.totalClientes || 0 },
      { Métrica: 'Total Transacciones', Valor: reportes.totalTransacciones || 0 }
    ];

    const wsResumen = XLSX.utils.json_to_sheet(resumen);
    wsResumen['!cols'] = [{ wch: 20 }, { wch: 18 }];
    XLSX.utils.book_append_sheet(wb, wsResumen, 'Resumen');

    // Hoja 2: Clientes con Saldo
    if (reportes.clientesConSaldo && reportes.clientesConSaldo.length > 0) {
      const datosClientes = reportes.clientesConSaldo.map(c => ({
        'Cliente': c.nombre_cliente,
        'Monto Total': `$${parseFloat(c.monto_total || 0).toFixed(2)}`,
        'Monto Pagado': `$${parseFloat((c.monto_total || 0) - (c.monto_pendiente || 0)).toFixed(2)}`,
        'Monto Pendiente': `$${parseFloat(c.monto_pendiente || 0).toFixed(2)}`,
        'Última Compra': moment(c.ultima_compra).format('DD/MM/YYYY')
      }));

      const wsClientes = XLSX.utils.json_to_sheet(datosClientes);
      wsClientes['!cols'] = [
        { wch: 20 },
        { wch: 12 },
        { wch: 12 },
        { wch: 12 },
        { wch: 12 }
      ];
      XLSX.utils.book_append_sheet(wb, wsClientes, 'Clientes Saldo');
    }

    // Hoja 3: Productos Vendidos
    if (reportes.productosVendidos && reportes.productosVendidos.length > 0) {
      const datosProductos = reportes.productosVendidos.map(p => ({
        'Producto': p.tipo_hilo,
        'Cantidad': p.cantidad_total,
        'Monto Total': `$${parseFloat(p.monto_total || 0).toFixed(2)}`,
        'Porcentaje': `${p.porcentaje || 0}%`
      }));

      const wsProductos = XLSX.utils.json_to_sheet(datosProductos);
      wsProductos['!cols'] = [
        { wch: 20 },
        { wch: 10 },
        { wch: 12 },
        { wch: 10 }
      ];
      XLSX.utils.book_append_sheet(wb, wsProductos, 'Productos');
    }

    XLSX.writeFile(wb, `${nombreArchivo}_${moment().format('YYYY-MM-DD')}.xlsx`);

    return true;
  } catch (error) {
    console.error('Error al exportar reportes:', error);
    throw error;
  }
};

/**
 * Exporta reporte detallado de ventas con estilos profesionales
 * @param {Array} ventas - Array de ventas filtradas por fecha
 * @param {String} desde - Fecha desde
 * @param {String} hasta - Fecha hasta
 * @param {String} nombreArchivo - Nombre del archivo
 */
export const exportarReporteVentasDetallado = (ventas, desde, hasta, nombreArchivo = 'Reporte_Ventas') => {
  try {
    const wb = XLSX.utils.book_new();

    // ==================== HOJA 1: DETALLE ====================
    const datosDetalle = ventas.map(venta => ({
      'Nota #': venta.numero_nota,
      'Fecha': moment(venta.fecha_venta).format('DD/MM/YYYY'),
      'Cliente': venta.cliente_nombre || 'N/A',
      'Tipo Hilo': venta.tipo_hilo || 'N/A',
      'Cantidad': venta.cantidad || 0,
      'Precio Unit.': `$${parseFloat(venta.precio_unitario || 0).toFixed(2)}`,
      'Subtotal': `$${parseFloat(venta.subtotal || 0).toFixed(2)}`,
      'Descuento': `$${parseFloat(venta.descuento_aplicado || 0).toFixed(2)}`,
      'Total Nota': `$${parseFloat(venta.monto_final || 0).toFixed(2)}`,
      'Est. Pago': venta.estado_pago || 'N/A',
      'Método Pago': venta.metodo_pago || 'N/A'
    }));

    const wsDetalle = XLSX.utils.json_to_sheet(datosDetalle);
    wsDetalle['!cols'] = [
      { wch: 10 },
      { wch: 12 },
      { wch: 18 },
      { wch: 15 },
      { wch: 10 },
      { wch: 12 },
      { wch: 12 },
      { wch: 12 },
      { wch: 12 },
      { wch: 12 },
      { wch: 15 }
    ];

    // Aplicar formato a encabezados (fila 1)
    for (let col = 0; col < 11; col++) {
      const cellRef = XLSX.utils.encode_col(col) + '1';
      wsDetalle[cellRef].s = {
        font: { bold: true, color: { rgb: 'FFFFFF' } },
        fill: { fgColor: { rgb: '4472C4' } },
        alignment: { horizontal: 'center', vertical: 'center' }
      };
    }

    XLSX.utils.book_append_sheet(wb, wsDetalle, 'Detalle');

    // ==================== HOJA 2: RESUMEN ====================
    const totalVendido = ventas.reduce((sum, v) => sum + (v.monto_total || 0), 0);
    const totalDescuentos = ventas.reduce((sum, v) => sum + (v.descuento_aplicado || 0), 0);
    const totalFinal = ventas.reduce((sum, v) => sum + (v.monto_final || 0), 0);
    const cantTransacciones = ventas.length;
    const cantClientes = new Set(ventas.map(v => v.cliente_id)).size;

    const resumen = [
      { 'Métrica': 'Período Reporte', 'Valor': `${moment(desde).format('DD/MM/YYYY')} - ${moment(hasta).format('DD/MM/YYYY')}` },
      { 'Métrica': 'Fecha Generación', 'Valor': moment().format('DD/MM/YYYY HH:mm') },
      { 'Métrica': '', 'Valor': '' },
      { 'Métrica': 'Total Vendido', 'Valor': `$${totalVendido.toFixed(2)}` },
      { 'Métrica': 'Total Descuentos', 'Valor': `$${totalDescuentos.toFixed(2)}` },
      { 'Métrica': 'Total Final', 'Valor': `$${totalFinal.toFixed(2)}` },
      { 'Métrica': '', 'Valor': '' },
      { 'Métrica': 'Cantidad Transacciones', 'Valor': cantTransacciones },
      { 'Métrica': 'Cantidad Clientes Únicos', 'Valor': cantClientes },
      { 'Métrica': 'Promedio por Transacción', 'Valor': `$${(totalFinal / (cantTransacciones || 1)).toFixed(2)}` }
    ];

    const wsResumen = XLSX.utils.json_to_sheet(resumen);
    wsResumen['!cols'] = [{ wch: 25 }, { wch: 25 }];

    // Formatear encabezados
    wsResumen['A1'].s = {
      font: { bold: true, color: { rgb: 'FFFFFF' } },
      fill: { fgColor: { rgb: '4472C4' } }
    };
    wsResumen['B1'].s = {
      font: { bold: true, color: { rgb: 'FFFFFF' } },
      fill: { fgColor: { rgb: '4472C4' } }
    };

    // Formatear totales en negrita
    const totalesRows = [4, 5, 6, 8, 9, 10];
    totalesRows.forEach(row => {
      wsResumen[`A${row}`].s = { font: { bold: true } };
      wsResumen[`B${row}`].s = { font: { bold: true }, fill: { fgColor: { rgb: 'E7E6E6' } } };
    });

    XLSX.utils.book_append_sheet(wb, wsResumen, 'Resumen');

    // ==================== HOJA 3: CLIENTES ====================
    const clientesData = {};
    ventas.forEach(v => {
      if (!clientesData[v.cliente_id]) {
        clientesData[v.cliente_id] = {
          nombre: v.cliente_nombre,
          totalVentas: 0,
          cantNotas: 0,
          totalDescuentos: 0,
          totalFinal: 0
        };
      }
      clientesData[v.cliente_id].totalVentas += v.monto_total || 0;
      clientesData[v.cliente_id].cantNotas += 1;
      clientesData[v.cliente_id].totalDescuentos += v.descuento_aplicado || 0;
      clientesData[v.cliente_id].totalFinal += v.monto_final || 0;
    });

    const clientesResumen = Object.values(clientesData).map(c => ({
      'Cliente': c.nombre,
      'Notas': c.cantNotas,
      'Total Vendido': `$${c.totalVentas.toFixed(2)}`,
      'Descuentos': `$${c.totalDescuentos.toFixed(2)}`,
      'Total Final': `$${c.totalFinal.toFixed(2)}`
    }));

    const wsClientes = XLSX.utils.json_to_sheet(clientesResumen);
    wsClientes['!cols'] = [
      { wch: 20 },
      { wch: 10 },
      { wch: 15 },
      { wch: 15 },
      { wch: 15 }
    ];

    for (let col = 0; col < 5; col++) {
      const cellRef = XLSX.utils.encode_col(col) + '1';
      wsClientes[cellRef].s = {
        font: { bold: true, color: { rgb: 'FFFFFF' } },
        fill: { fgColor: { rgb: '4472C4' } }
      };
    }

    XLSX.utils.book_append_sheet(wb, wsClientes, 'Por Cliente');

    // Descargar archivo con nombre personalizado
    const nombreArchivoPdf = `${nombreArchivo}_${moment(desde).format('YYYY-MM-DD')}_al_${moment(hasta).format('YYYY-MM-DD')}.xlsx`;
    XLSX.writeFile(wb, nombreArchivoPdf);

    return true;
  } catch (error) {
    console.error('Error al exportar reporte detallado:', error);
    throw error;
  }
};

/**
 * Exporta todo el historial (backup completo)
 * @param {Object} allData - Objeto con todos los datos (ventas, clientes, pagos)
 * @param {String} nombreArchivo - Nombre del archivo a descargar
 */
export const exportarBackupCompleto = (allData, nombreArchivo = 'Backup_Completo') => {
  try {
    const wb = XLSX.utils.book_new();

    // Hoja 1: Clientes
    if (allData.clientes && allData.clientes.length > 0) {
      const datosClientes = allData.clientes.map(c => ({
        'ID': c.id,
        'Nombre': c.nombre,
        'Teléfono': c.telefono || 'N/A',
        'Domicilio': c.domicilio || 'N/A',
        'Ciudad': c.ciudad || 'N/A',
        'Descuento': `${c.descuento_personalizado || 0}%`,
        'Estado': c.estado_cliente || 'activo'
      }));

      const ws = XLSX.utils.json_to_sheet(datosClientes);
      ws['!cols'] = [
        { wch: 8 },
        { wch: 20 },
        { wch: 15 },
        { wch: 25 },
        { wch: 15 },
        { wch: 10 },
        { wch: 12 }
      ];
      XLSX.utils.book_append_sheet(wb, ws, 'Clientes');
    }

    // Hoja 2: Ventas
    if (allData.ventas && allData.ventas.length > 0) {
      const datosVentas = allData.ventas.map(v => ({
        'Nota #': v.numero_nota,
        'Fecha': moment(v.fecha_venta).format('DD/MM/YYYY'),
        'Cliente ID': v.cliente_id,
        'Subtotal': parseFloat(v.monto_total || 0),
        'Descuento': parseFloat(v.descuento_aplicado || 0),
        'Total': parseFloat(v.monto_final || 0),
        'Estado': v.estado_pago,
        'Método Pago': v.metodo_pago || 'N/A'
      }));

      const ws = XLSX.utils.json_to_sheet(datosVentas);
      ws['!cols'] = [
        { wch: 10 },
        { wch: 12 },
        { wch: 10 },
        { wch: 10 },
        { wch: 10 },
        { wch: 10 },
        { wch: 15 },
        { wch: 15 }
      ];
      XLSX.utils.book_append_sheet(wb, ws, 'Ventas');
    }

    // Hoja 3: Pagos
    if (allData.pagos && allData.pagos.length > 0) {
      const datosPagos = allData.pagos.map(p => ({
        'Nota #': p.numero_nota,
        'Fecha Pago': moment(p.fecha_pago).format('DD/MM/YYYY'),
        'Monto Pagado': parseFloat(p.monto_pagado || 0),
        'Método': p.metodo_pago || 'N/A',
        'Referencia': p.referencia || 'N/A'
      }));

      const ws = XLSX.utils.json_to_sheet(datosPagos);
      ws['!cols'] = [
        { wch: 10 },
        { wch: 12 },
        { wch: 12 },
        { wch: 15 },
        { wch: 15 }
      ];
      XLSX.utils.book_append_sheet(wb, ws, 'Pagos');
    }

    XLSX.writeFile(wb, `${nombreArchivo}_${moment().format('YYYY-MM-DD_HH-mm-ss')}.xlsx`);

    return true;
  } catch (error) {
    console.error('Error al exportar backup completo:', error);
    throw error;
  }
};

/**
 * Exporta registro completo de ventas similar al PDF "ventas 2026.pdf"
 * Genera un ÚNICO Excel con todas las columnas especificadas
 * @param {Array} ventas - Array de todas las ventas
 * @param {Array} clientes - Array de clientes
 * @param {string} desde - Fecha inicial (YYYY-MM-DD)
 * @param {string} hasta - Fecha final (YYYY-MM-DD)
 * @returns {void} - Descarga el archivo Excel
 */
export const exportarRegistroVentasCompleto = (ventas, clientes, desde, hasta) => {
  try {
    if (!Array.isArray(ventas) || ventas.length === 0) {
      alert('No hay datos para exportar');
      return false;
    }

    // Filtrar ventas por rango de fechas
    const ventasFiltradas = ventas
      .filter(v => {
        const fechaVenta = moment(v.fecha_venta).format('YYYY-MM-DD');
        return fechaVenta >= desde && fechaVenta <= hasta;
      })
      .sort((a, b) => new Date(a.fecha_venta) - new Date(b.fecha_venta));

    if (ventasFiltradas.length === 0) {
      alert('No hay ventas en el rango de fechas seleccionado');
      return false;
    }

    const ws = XLSX.utils.aoa_to_sheet([]);

    // ========== ENCABEZADO PRINCIPAL ==========
    ws['A1'] = {
      t: 's',
      v: 'Control de notas, pagos y depósitos',
      s: {
        fill: { fgColor: { rgb: 'FFCC0000' } },
        font: { bold: true, color: { rgb: 'FFFFFFFF' }, size: 14 },
        alignment: { horizontal: 'center', vertical: 'center' }
      }
    };
    ws['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 9 } }];

    // Periodo
    ws['A3'] = { t: 's', v: `Período: ${moment(desde).format('DD/MM/YYYY')} al ${moment(hasta).format('DD/MM/YYYY')}` };
    ws['A4'] = { t: 's', v: `Generado: ${moment().format('DD/MM/YYYY HH:mm')}` };

    // ========== ENCABEZADOS DE COLUMNAS ==========
    const encabezados = [
      'Fecha',
      'Num. De nota y comprador',
      'Domicilio, num. de teléfono',
      'Piñas vendidas num. y color',
      'Depósito a que nombre y/o efectivo',
      'Pagada/no pagada',
      'Precio de piña',
      'Cantidad',
      'Comentario',
      'P.V. por semana'
    ];

    const headerStyle = {
      fill: { fgColor: { rgb: 'FF4472C4' } },
      font: { color: { rgb: 'FFFFFFFF' }, bold: true, size: 11 },
      alignment: { horizontal: 'center', vertical: 'center', wrapText: true },
      border: {
        top: { style: 'thin', color: { rgb: 'FF000000' } },
        bottom: { style: 'thin', color: { rgb: 'FF000000' } },
        left: { style: 'thin', color: { rgb: 'FF000000' } },
        right: { style: 'thin', color: { rgb: 'FF000000' } }
      }
    };

    const filaNumeroDatos = 6;
    encabezados.forEach((header, index) => {
      const col = String.fromCharCode(65 + index);
      ws[`${col}${filaNumeroDatos}`] = {
        t: 's',
        v: header,
        s: headerStyle
      };
    });

    // ========== DATOS DE VENTAS ==========
    let currentRow = filaNumeroDatos + 1;
    const datosRows = [];

    ventasFiltradas.forEach((venta) => {
      const cliente = clientes.find(c => c.id === venta.cliente_id);
      const fecha = moment(venta.fecha_venta).format('DD/MM/YYYY');
      const notaComprador = `${venta.numero_nota} ${cliente?.nombre || 'No especificado'}`;
      const domicilio = `${cliente?.domicilio || ''}, ${cliente?.telefono || ''}`;

      // Piñas vendidas - si hay detalles, usar esos; si no, usar datos básicos
      let piñasVendidas = '';
      if (venta.detalles && venta.detalles.length > 0) {
        piñasVendidas = venta.detalles
          .map(d => `${d.cantidad || ''} piñas ${d.tipo_hilo || ''}`)
          .join('\n');
      } else {
        piñasVendidas = `${venta.cantidad || ''} piñas`;
      }

      const deposito = venta.metodo_pago === 'deposito' ? 'Depósito' : 'Efectivo';
      const estado = venta.estado_pago === 'pagado' ? 'Pagado' : 'No pagado';
      const precio = venta.precio_unitario ? `$${venta.precio_unitario}` : '';
      const cantidad = venta.cantidad || '';
      const comentario = venta.notas || '';
      const pvSemana = venta.monto_final ? `$${venta.monto_final}` : '';

      datosRows.push([fecha, notaComprador, domicilio, piñasVendidas, deposito, estado, precio, cantidad, comentario, pvSemana]);
    });

    // Escribir datos en el worksheet
    datosRows.forEach((row, rowIndex) => {
      row.forEach((cell, colIndex) => {
        const col = String.fromCharCode(65 + colIndex);
        const rowNum = currentRow + rowIndex;

        ws[`${col}${rowNum}`] = {
          t: 's',
          v: cell,
          s: {
            border: {
              top: { style: 'thin' },
              bottom: { style: 'thin' },
              left: { style: 'thin' },
              right: { style: 'thin' }
            },
            alignment: { wrapText: true, vertical: 'top' }
          }
        };
      });
    });

    // ========== ANCHO DE COLUMNAS ==========
    ws['!cols'] = [
      { wch: 12 },  // Fecha
      { wch: 25 },  // Num. De nota y comprador
      { wch: 30 },  // Domicilio, num. de teléfono
      { wch: 35 },  // Piñas vendidas
      { wch: 20 },  // Depósito
      { wch: 15 },  // Pagada/no pagada
      { wch: 12 },  // Precio
      { wch: 10 },  // Cantidad
      { wch: 20 },  // Comentario
      { wch: 15 }   // P.V. por semana
    ];

    // Altura de filas para mejor legibilidad
    ws['!rows'] = [{ hpx: 25 }]; // Encabezado más alto

    // ========== DEFINIR RANGO VÁLIDO DEL WORKSHEET ==========
    // CRÍTICO: Sin esto, XLSX no sabe qué datos guardar
    const lastRow = currentRow + datosRows.length - 1;
    ws['!ref'] = XLSX.utils.encode_range({
      s: { c: 0, r: 0 },  // Inicio: A1
      e: { c: 9, r: lastRow }  // Fin: última columna y fila con datos
    });

    // ========== CREAR WORKBOOK ==========
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Registro de Ventas');

    // ========== DESCARGAR ==========
    const nombreArchivo = `Control_Ventas_${moment(desde).format('DD-MM-YYYY')}_al_${moment(hasta).format('DD-MM-YYYY')}_${moment().format('YYYY-MM-DD_HHmmss')}.xlsx`;
    XLSX.writeFile(wb, nombreArchivo);

    return true;
  } catch (error) {
    console.error('Error al exportar registro de ventas:', error);
    throw error;
  }
};
