import { jsPDF } from 'jspdf';
import moment from 'moment';

/**
 * Genera una Nota de Remisión en formato PDF
 * @param {Object} venta - Datos de la venta
 * @param {Object} cliente - Datos del cliente
 * @param {Array} detallesVenta - Detalle de líneas de la venta
 * @param {string} nombreEmpresa - Nombre de la empresa (opcional)
 * @returns {void} - Descarga el PDF
 */
export function generarNotaRemisionPDF(venta, cliente, detallesVenta = [], nombreEmpresa = 'Gestión de Hilos') {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  // Colores
  const colorPrimario = [68, 114, 196]; // Azul
  const colorTexto = [0, 0, 0];
  const colorFondo = [242, 242, 242]; // Gris claro

  // Posición inicial
  let y = 10;

  // ========== ENCABEZADO ==========
  doc.setFillColor(...colorPrimario);
  doc.rect(0, 0, 210, 30, 'F');

  // Título
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont(undefined, 'bold');
  doc.text(nombreEmpresa, 15, 12);

  doc.setFontSize(10);
  doc.setFont(undefined, 'normal');
  doc.text('NOTA DE REMISIÓN', 15, 22);

  y = 35;

  // ========== INFORMACIÓN GENERAL ==========
  doc.setTextColor(...colorTexto);
  doc.setFontSize(10);
  doc.setFont(undefined, 'bold');
  doc.text(`Nota #: ${venta.numero_nota || 'N/A'}`, 15, y);
  doc.text(`Fecha: ${moment(venta.fecha_venta).format('DD/MM/YYYY')}`, 110, y);

  y += 7;
  doc.setFont(undefined, 'normal');
  doc.text(`Hora: ${moment(venta.fecha_venta).format('HH:mm')}`, 110, y);

  y += 12;

  // ========== DATOS DEL CLIENTE ==========
  doc.setFont(undefined, 'bold');
  doc.setFontSize(11);
  doc.text('DATOS DEL CLIENTE:', 15, y);

  y += 7;
  doc.setFont(undefined, 'normal');
  doc.setFontSize(10);

  const clienteInfo = [
    `Nombre: ${cliente?.nombre || 'No especificado'}`,
    `Teléfono: ${cliente?.telefono || 'No especificado'}`,
    `Domicilio: ${cliente?.domicilio || 'No especificado'}`,
    `Ciudad: ${cliente?.ciudad || 'No especificado'}`
  ];

  clienteInfo.forEach((info, index) => {
    doc.text(info, 15, y + index * 5);
  });

  y += 25;

  // ========== TABLA DE PRODUCTOS ==========
  doc.setFont(undefined, 'bold');
  doc.setFillColor(...colorPrimario);
  doc.setTextColor(255, 255, 255);

  const tableHeaders = ['Tipo Hilo', 'Cantidad', 'Precio Unit.', 'Subtotal', 'Descuento', 'Total'];
  const colWidths = [40, 25, 25, 30, 25, 30];
  let xPos = 15;

  tableHeaders.forEach((header, index) => {
    doc.text(header, xPos, y, { maxWidth: colWidths[index] - 2, align: 'right' });
    xPos += colWidths[index];
  });

  y += 7;
  doc.setTextColor(...colorTexto);
  doc.setFont(undefined, 'normal');

  // Líneas de la venta
  if (Array.isArray(detallesVenta) && detallesVenta.length > 0) {
    detallesVenta.forEach((detalle, index) => {
      // Alternar color de fondo
      if (index % 2 === 0) {
        doc.setFillColor(...colorFondo);
        doc.rect(15, y - 4, 180, 6, 'F');
      }

      const cantidad = detalle.cantidad || 0;
      const precioUnitario = parseFloat(detalle.precio_unitario || 0);
      const subtotal = cantidad * precioUnitario;
      const descuentoLinea = parseFloat(detalle.descuento_linea || 0);
      const totalLinea = subtotal - descuentoLinea;

      doc.setFontSize(9);
      xPos = 15;

      // Tipo Hilo
      doc.text(detalle.tipo_hilo || 'N/A', xPos, y);
      xPos += colWidths[0];

      // Cantidad
      doc.text(cantidad.toString(), xPos, y, { align: 'right' });
      xPos += colWidths[1];

      // Precio Unitario
      doc.text(`$${precioUnitario.toFixed(2)}`, xPos, y, { align: 'right' });
      xPos += colWidths[2];

      // Subtotal
      doc.text(`$${subtotal.toFixed(2)}`, xPos, y, { align: 'right' });
      xPos += colWidths[3];

      // Descuento
      doc.text(`$${descuentoLinea.toFixed(2)}`, xPos, y, { align: 'right' });
      xPos += colWidths[4];

      // Total Línea
      doc.setFont(undefined, 'bold');
      doc.text(`$${totalLinea.toFixed(2)}`, xPos, y, { align: 'right' });
      doc.setFont(undefined, 'normal');

      y += 6;
    });
  } else {
    // Si no hay detalles, mostrar nota simple
    doc.text(`Nota #${venta.numero_nota} - Monto Total: $${(venta.monto_final || 0).toFixed(2)}`, 15, y);
    y += 10;
  }

  y += 5;

  // ========== LÍNEA DIVISORIA ==========
  doc.setDrawColor(...colorPrimario);
  doc.line(15, y, 195, y);

  y += 8;

  // ========== RESUMEN FINANCIERO ==========
  const resumenItems = [
    { label: 'Subtotal:', value: venta.monto_final - (venta.descuento_total || 0) },
    { label: 'Descuentos:', value: venta.descuento_total || 0 },
    { label: 'TOTAL A COBRAR:', value: venta.monto_final || 0, bold: true }
  ];

  xPos = 130;
  resumenItems.forEach((item, index) => {
    if (item.bold) {
      doc.setFont(undefined, 'bold');
      doc.setFillColor(...colorPrimario);
      doc.setTextColor(255, 255, 255);
      doc.rect(130, y - 4, 65, 6, 'F');
    }

    doc.text(item.label, xPos, y);
    doc.text(`$${item.value.toFixed(2)}`, xPos + 50, y, { align: 'right' });
    doc.setFont(undefined, 'normal');
    doc.setTextColor(...colorTexto);
    y += 6;
  });

  y += 5;

  // ========== ESTADO DE PAGO ==========
  doc.setFontSize(10);
  doc.setFont(undefined, 'bold');
  doc.text('ESTADO DE PAGO:', 15, y);
  y += 6;

  doc.setFont(undefined, 'normal');
  const estadoPago = venta.estado_pago === 'pagado' ? 'PAGADO' : 'PENDIENTE DE PAGO';
  const colorEstado = venta.estado_pago === 'pagado' ? [0, 128, 0] : [192, 0, 0];
  doc.setTextColor(...colorEstado);
  doc.text(estadoPago, 15, y);

  doc.setTextColor(...colorTexto);
  y += 5;
  if (venta.metodo_pago) {
    doc.text(`Método: ${venta.metodo_pago}`, 15, y);
    y += 5;
  }

  if (venta.notas) {
    doc.setFontSize(9);
    y += 3;
    doc.text('Notas:', 15, y);
    y += 4;
    const notasText = doc.splitTextToSize(venta.notas, 180);
    doc.text(notasText, 15, y);
    y += notasText.length * 4;
  }

  // ========== PIE DE PÁGINA ==========
  y = 280;
  doc.setFontSize(8);
  doc.setTextColor(150, 150, 150);
  doc.text(`Generado el: ${moment().format('DD/MM/YYYY HH:mm')}`, 15, y);
  doc.text(`Nota de Remisión #${venta.numero_nota}`, 110, y);
  doc.text('Página 1 de 1', 180, y);

  // Descargar el PDF
  const nombreArchivo = `Nota_Remision_${venta.numero_nota}_${moment().format('YYYY-MM-DD')}.pdf`;
  doc.save(nombreArchivo);
}

/**
 * Genera múltiples Notas de Remisión en un solo PDF
 * @param {Array} ventas - Array de ventas
 * @param {Array} clientes - Array de clientes
 * @param {string} nombreEmpresa - Nombre de la empresa
 * @returns {void} - Descarga el PDF
 */
export function generarMultiplesNotasRemision(ventas, clientes, nombreEmpresa = 'Gestión de Hilos') {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const colorPrimario = [68, 114, 196];
  let isFirstPage = true;

  ventas.forEach((venta, ventaIndex) => {
    // Agregar nueva página después de la primera
    if (!isFirstPage) {
      doc.addPage();
    }
    isFirstPage = false;

    const cliente = clientes.find(c => c.id === venta.cliente_id);
    let y = 10;

    // Encabezado reducido para múltiples notas
    doc.setFillColor(...colorPrimario);
    doc.rect(0, 0, 210, 20, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.setFont(undefined, 'bold');
    doc.text(`NOTA #${venta.numero_nota}`, 15, 12);

    y = 25;

    // Información compacta
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(9);
    doc.setFont(undefined, 'normal');

    doc.text(`Cliente: ${cliente?.nombre || 'No especificado'}`, 15, y);
    doc.text(`Fecha: ${moment(venta.fecha_venta).format('DD/MM/YYYY')}`, 110, y);
    y += 5;

    doc.text(`Teléfono: ${cliente?.telefono || 'N/A'}`, 15, y);
    doc.text(`Total: $${venta.monto_final.toFixed(2)}`, 110, y);
    y += 5;

    // Línea divisoria
    doc.setDrawColor(...colorPrimario);
    doc.line(15, y, 195, y);
    y += 5;

    // Información de pago
    doc.setFont(undefined, 'bold');
    const estadoPago = venta.estado_pago === 'pagado' ? 'PAGADO' : 'PENDIENTE';
    doc.text(`Estado: ${estadoPago}`, 15, y);
    y += 6;

    if (venta.metodo_pago) {
      doc.setFont(undefined, 'normal');
      doc.text(`Método de Pago: ${venta.metodo_pago}`, 15, y);
    }
  });

  const nombreArchivo = `Notas_Remision_${moment().format('YYYY-MM-DD_HHmmss')}.pdf`;
  doc.save(nombreArchivo);
}
