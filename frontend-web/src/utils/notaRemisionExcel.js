import * as XLSX from 'xlsx';
import moment from 'moment';

/**
 * Genera una Nota de Remisión en formato Excel (editable)
 * @param {Object} venta - Datos de la venta
 * @param {Object} cliente - Datos del cliente
 * @param {Array} detallesVenta - Detalle de líneas de la venta
 * @param {string} nombreEmpresa - Nombre de la empresa
 * @returns {void} - Descarga el archivo Excel
 */
export function generarNotaRemisionExcel(venta, cliente, detallesVenta = [], nombreEmpresa = 'Gestión de Hilos') {
  // Crear un nuevo workbook
  const ws = XLSX.utils.aoa_to_sheet([]);

  // Estilos básicos
  const headerStyle = {
    fill: { fgColor: { rgb: 'FF4472C4' } },
    font: { color: { rgb: 'FFFFFFFF' }, bold: true },
    alignment: { horizontal: 'center', vertical: 'center' },
    border: { top: { style: 'thin' }, bottom: { style: 'thin' }, left: { style: 'thin' }, right: { style: 'thin' } }
  };

  const boldStyle = {
    font: { bold: true },
    alignment: { horizontal: 'left' }
  };

  const rightAlignStyle = {
    alignment: { horizontal: 'right' }
  };

  const currencyStyle = {
    alignment: { horizontal: 'right' },
    numFmt: '$#,##0.00'
  };

  // ========== ENCABEZADO ==========
  ws['A1'] = { t: 's', v: nombreEmpresa, s: { ...boldStyle, font: { bold: true, size: 16 } } };
  ws['A2'] = { t: 's', v: 'NOTA DE REMISIÓN', s: { ...boldStyle, font: { bold: true, size: 12 } } };

  // ========== INFORMACIÓN GENERAL ==========
  const fechaGeneracion = moment().format('DD/MM/YYYY HH:mm');
  ws['A4'] = { t: 's', v: `Nota #:`, s: boldStyle };
  ws['B4'] = { t: 's', v: venta.numero_nota || 'N/A' };

  ws['D4'] = { t: 's', v: `Fecha:`, s: boldStyle };
  ws['E4'] = { t: 's', v: moment(venta.fecha_venta).format('DD/MM/YYYY') };

  ws['A5'] = { t: 's', v: `Generado:`, s: boldStyle };
  ws['B5'] = { t: 's', v: fechaGeneracion };

  // ========== DATOS DEL CLIENTE ==========
  ws['A7'] = { t: 's', v: 'DATOS DEL CLIENTE:', s: { ...boldStyle, font: { bold: true, size: 11 } } };

  ws['A8'] = { t: 's', v: 'Nombre:', s: boldStyle };
  ws['B8'] = { t: 's', v: cliente?.nombre || 'No especificado' };

  ws['A9'] = { t: 's', v: 'Teléfono:', s: boldStyle };
  ws['B9'] = { t: 's', v: cliente?.telefono || 'No especificado' };

  ws['A10'] = { t: 's', v: 'Domicilio:', s: boldStyle };
  ws['B10'] = { t: 's', v: cliente?.domicilio || 'No especificado' };

  ws['A11'] = { t: 's', v: 'Ciudad:', s: boldStyle };
  ws['B11'] = { t: 's', v: cliente?.ciudad || 'No especificado' };

  // ========== TABLA DE PRODUCTOS ==========
  ws['A13'] = { t: 's', v: 'DETALLE DE PRODUCTOS:', s: { ...boldStyle, font: { bold: true, size: 11 } } };

  // Encabezados de la tabla
  const tableHeaders = ['Tipo Hilo', 'Cantidad', 'Precio Unitario', 'Subtotal', 'Descuento', 'Total'];
  const headerRow = 14;

  tableHeaders.forEach((header, index) => {
    const col = String.fromCharCode(65 + index); // A, B, C, etc.
    ws[`${col}${headerRow}`] = {
      t: 's',
      v: header,
      s: headerStyle
    };
  });

  // Establecer ancho de columnas
  ws['!cols'] = [
    { wch: 20 }, // Tipo Hilo
    { wch: 12 }, // Cantidad
    { wch: 16 }, // Precio Unitario
    { wch: 14 }, // Subtotal
    { wch: 14 }, // Descuento
    { wch: 14 }  // Total
  ];

  // Llenar datos de productos
  let currentRow = headerRow + 1;

  if (Array.isArray(detallesVenta) && detallesVenta.length > 0) {
    detallesVenta.forEach((detalle, index) => {
      const cantidad = detalle.cantidad || 0;
      const precioUnitario = parseFloat(detalle.precio_unitario || 0);
      const subtotal = cantidad * precioUnitario;
      const descuentoLinea = parseFloat(detalle.descuento_linea || 0);
      const totalLinea = subtotal - descuentoLinea;

      // Tipo Hilo
      ws[`A${currentRow}`] = { t: 's', v: detalle.tipo_hilo || 'N/A' };

      // Cantidad
      ws[`B${currentRow}`] = { t: 'n', v: cantidad };

      // Precio Unitario
      ws[`C${currentRow}`] = { t: 'n', v: precioUnitario, s: currencyStyle };

      // Subtotal (fórmula)
      ws[`D${currentRow}`] = { t: 'n', v: subtotal, s: currencyStyle };

      // Descuento
      ws[`E${currentRow}`] = { t: 'n', v: descuentoLinea, s: currencyStyle };

      // Total (fórmula)
      ws[`F${currentRow}`] = { t: 'n', v: totalLinea, s: currencyStyle };

      currentRow++;
    });
  } else {
    // Si no hay detalles, mostrar una fila vacía para edición
    ws[`A${currentRow}`] = { t: 's', v: '' };
    ws[`B${currentRow}`] = { t: 'n', v: 0 };
    ws[`C${currentRow}`] = { t: 'n', v: 0, s: currencyStyle };
    ws[`D${currentRow}`] = { t: 'n', v: 0, s: currencyStyle };
    ws[`E${currentRow}`] = { t: 'n', v: 0, s: currencyStyle };
    ws[`F${currentRow}`] = { t: 'n', v: 0, s: currencyStyle };
    currentRow++;
  }

  currentRow++;

  // ========== RESUMEN FINANCIERO ==========
  ws[`A${currentRow}`] = { t: 's', v: 'RESUMEN FINANCIERO:', s: { ...boldStyle, font: { bold: true, size: 10 } } };
  currentRow += 2;

  const subtotal = (venta.monto_final || 0) - (venta.descuento_total || 0);
  const totalDescuentos = venta.descuento_total || 0;
  const totalFinal = venta.monto_final || 0;

  // Filas de resumen
  ws[`D${currentRow}`] = { t: 's', v: 'Subtotal:', s: boldStyle };
  ws[`F${currentRow}`] = { t: 'n', v: subtotal, s: currencyStyle };
  currentRow++;

  ws[`D${currentRow}`] = { t: 's', v: 'Descuentos:', s: boldStyle };
  ws[`F${currentRow}`] = { t: 'n', v: totalDescuentos, s: currencyStyle };
  currentRow++;

  // Total (destacado)
  ws[`D${currentRow}`] = {
    t: 's',
    v: 'TOTAL A COBRAR:',
    s: {
      ...boldStyle,
      fill: { fgColor: { rgb: 'FF4472C4' } },
      font: { bold: true, color: { rgb: 'FFFFFFFF' } }
    }
  };
  ws[`F${currentRow}`] = {
    t: 'n',
    v: totalFinal,
    s: {
      ...currencyStyle,
      fill: { fgColor: { rgb: 'FF4472C4' } },
      font: { bold: true, color: { rgb: 'FFFFFFFF' } }
    }
  };
  currentRow += 2;

  // ========== ESTADO DE PAGO ==========
  ws[`A${currentRow}`] = { t: 's', v: 'ESTADO DE PAGO:', s: { ...boldStyle, font: { bold: true, size: 10 } } };
  currentRow++;

  const estadoPago = venta.estado_pago === 'pagado' ? 'PAGADO' : 'PENDIENTE DE PAGO';
  ws[`A${currentRow}`] = { t: 's', v: `Estado: ${estadoPago}`, s: boldStyle };
  currentRow++;

  if (venta.metodo_pago) {
    ws[`A${currentRow}`] = { t: 's', v: `Método de Pago: ${venta.metodo_pago}`, s: boldStyle };
    currentRow++;
  }

  currentRow++;

  // ========== NOTAS ==========
  if (venta.notas) {
    ws[`A${currentRow}`] = { t: 's', v: 'NOTAS:', s: { ...boldStyle, font: { bold: true } } };
    currentRow++;
    ws[`A${currentRow}`] = { t: 's', v: venta.notas };
    ws.merge(`A${currentRow}:F${currentRow}`);
  }

  // ========== CREAR WORKBOOK ==========
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Nota de Remisión');

  // Descargar archivo
  const nombreArchivo = `Nota_Remision_${venta.numero_nota}_${moment().format('YYYY-MM-DD')}.xlsx`;
  XLSX.writeFile(wb, nombreArchivo);
}

/**
 * Genera un template vacío para crear nuevas notas de remisión
 * @param {string} nombreEmpresa - Nombre de la empresa
 * @returns {void} - Descarga el template
 */
export function generarTemplateNotaRemision(nombreEmpresa = 'Gestión de Hilos') {
  const ws = XLSX.utils.aoa_to_sheet([]);

  // Encabezado
  ws['A1'] = { t: 's', v: nombreEmpresa, s: { font: { bold: true, size: 16 } } };
  ws['A2'] = { t: 's', v: 'NOTA DE REMISIÓN - TEMPLATE', s: { font: { bold: true, size: 12 } } };

  // Información general
  ws['A4'] = { t: 's', v: 'Nota #:', s: { font: { bold: true } } };
  ws['B4'] = { t: 's', v: '' };

  ws['D4'] = { t: 's', v: 'Fecha:', s: { font: { bold: true } } };
  ws['E4'] = { t: 's', v: moment().format('DD/MM/YYYY') };

  // Datos del cliente
  ws['A7'] = { t: 's', v: 'DATOS DEL CLIENTE:', s: { font: { bold: true, size: 11 } } };

  ws['A8'] = { t: 's', v: 'Nombre:', s: { font: { bold: true } } };
  ws['B8'] = { t: 's', v: '' };

  ws['A9'] = { t: 's', v: 'Teléfono:', s: { font: { bold: true } } };
  ws['B9'] = { t: 's', v: '' };

  ws['A10'] = { t: 's', v: 'Domicilio:', s: { font: { bold: true } } };
  ws['B10'] = { t: 's', v: '' };

  ws['A11'] = { t: 's', v: 'Ciudad:', s: { font: { bold: true } } };
  ws['B11'] = { t: 's', v: '' };

  // Tabla de productos
  ws['A13'] = { t: 's', v: 'DETALLE DE PRODUCTOS:', s: { font: { bold: true, size: 11 } } };

  const headers = ['Tipo Hilo', 'Cantidad', 'Precio Unitario', 'Subtotal', 'Descuento', 'Total'];
  headers.forEach((header, index) => {
    const col = String.fromCharCode(65 + index);
    ws[`${col}14`] = {
      t: 's',
      v: header,
      s: {
        fill: { fgColor: { rgb: 'FF4472C4' } },
        font: { bold: true, color: { rgb: 'FFFFFFFF' } }
      }
    };
  });

  // Filas vacías para llenar
  for (let i = 15; i <= 24; i++) {
    ws[`A${i}`] = { t: 's', v: '' };
    ws[`B${i}`] = { t: 'n', v: '' };
    ws[`C${i}`] = { t: 'n', v: '' };
    ws[`D${i}`] = { t: 'n', v: '' };
    ws[`E${i}`] = { t: 'n', v: '' };
    ws[`F${i}`] = { t: 'n', v: '' };
  }

  // Resumen
  ws['A26'] = { t: 's', v: 'RESUMEN FINANCIERO:', s: { font: { bold: true, size: 10 } } };
  ws['D28'] = { t: 's', v: 'Subtotal:', s: { font: { bold: true } } };
  ws['F28'] = { t: 'n', v: 0 };

  ws['D29'] = { t: 's', v: 'Descuentos:', s: { font: { bold: true } } };
  ws['F29'] = { t: 'n', v: 0 };

  ws['D30'] = { t: 's', v: 'TOTAL A COBRAR:', s: { font: { bold: true, color: { rgb: 'FFFFFFFF' } }, fill: { fgColor: { rgb: 'FF4472C4' } } } };
  ws['F30'] = { t: 'n', v: 0 };

  // Ancho de columnas
  ws['!cols'] = [
    { wch: 20 },
    { wch: 12 },
    { wch: 16 },
    { wch: 14 },
    { wch: 14 },
    { wch: 14 }
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Template');

  XLSX.writeFile(wb, `Template_Nota_Remision_${moment().format('YYYY-MM-DD')}.xlsx`);
}
