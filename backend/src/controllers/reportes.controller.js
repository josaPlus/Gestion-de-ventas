import { getDatabase } from '../database.js';

export async function reportePorCliente(req, res) {
  try {
    const { clienteId } = req.params;
    const db = getDatabase();

    // Verificar que cliente existe y pertenece al usuario
    const cliente = await db.get(
      'SELECT * FROM clientes WHERE id = ? AND usuario_id = ?',
      [clienteId, req.userId]
    );

    if (!cliente) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }

    // Total de compras
    const totalCompras = await db.get(
      'SELECT COUNT(*) as count FROM notas_remision WHERE cliente_id = ?',
      [clienteId]
    );

    // Total gastado
    const totalGastado = await db.get(
      'SELECT COALESCE(SUM(monto_final), 0) as total FROM notas_remision WHERE cliente_id = ?',
      [clienteId]
    );

    // Promedio por compra
    const promedio = totalCompras.count > 0 ? totalGastado.total / totalCompras.count : 0;

    // Últimas 10 compras
    const ultimas = await db.all(
      `SELECT numero_nota, fecha_venta, monto_final, estado_pago
       FROM notas_remision
       WHERE cliente_id = ?
       ORDER BY fecha_venta DESC
       LIMIT 10`,
      [clienteId]
    );

    // Productos más comprados
    const productos = await db.all(
      `SELECT tipo_hilo, SUM(cantidad) as cantidad_total, SUM(subtotal) as monto_total
       FROM detalles_nota
       WHERE nota_id IN (SELECT id FROM notas_remision WHERE cliente_id = ?)
       GROUP BY tipo_hilo
       ORDER BY cantidad_total DESC`,
      [clienteId]
    );

    // Tendencia (últimos 6 meses)
    const tendencia = await db.all(
      `SELECT
         strftime('%Y-%m', fecha_venta) as mes,
         SUM(monto_final) as total,
         COUNT(*) as count
       FROM notas_remision
       WHERE cliente_id = ?
       GROUP BY mes
       ORDER BY mes DESC
       LIMIT 6`,
      [clienteId]
    );

    res.json({
      cliente,
      estadisticas: {
        total_compras: totalCompras.count,
        total_gastado: totalGastado.total,
        promedio_por_compra: promedio
      },
      ultimas_compras: ultimas,
      productos_favoritos: productos,
      tendencia: tendencia.reverse()
    });
  } catch (error) {
    console.error('Error en reportePorCliente:', error);
    res.status(500).json({ error: 'Error al obtener reporte' });
  }
}

export async function reportePorPeriodo(req, res) {
  try {
    const { desde, hasta } = req.query;

    if (!desde || !hasta) {
      return res.status(400).json({ error: 'Faltan parámetros desde y hasta' });
    }

    const db = getDatabase();

    // Total de ventas
    const totalVentas = await db.get(
      `SELECT COALESCE(SUM(monto_final), 0) as total, COUNT(*) as count
       FROM notas_remision
       WHERE usuario_id = ? AND fecha_venta >= ? AND fecha_venta <= ?`,
      [req.userId, desde, hasta]
    );

    // Promedio diario
    const diasEnPeriodo = Math.ceil((new Date(hasta) - new Date(desde)) / (1000 * 60 * 60 * 24)) + 1;
    const promedioDiario = diasEnPeriodo > 0 ? totalVentas.total / diasEnPeriodo : 0;

    // Productos más vendidos
    const productosVendidos = await db.all(
      `SELECT tipo_hilo, SUM(cantidad) as cantidad_total, SUM(subtotal) as monto_total
       FROM detalles_nota
       WHERE nota_id IN (
         SELECT id FROM notas_remision
         WHERE usuario_id = ? AND fecha_venta >= ? AND fecha_venta <= ?
       )
       GROUP BY tipo_hilo
       ORDER BY monto_total DESC`,
      [req.userId, desde, hasta]
    );

    // Ventas por día
    const ventasPorDia = await db.all(
      `SELECT fecha_venta, SUM(monto_final) as total, COUNT(*) as count
       FROM notas_remision
       WHERE usuario_id = ? AND fecha_venta >= ? AND fecha_venta <= ?
       GROUP BY fecha_venta
       ORDER BY fecha_venta ASC`,
      [req.userId, desde, hasta]
    );

    // Distribución por tipo de piña (pastel)
    const distribucion = await db.all(
      `SELECT tipo_hilo, COALESCE(SUM(subtotal), 0) as total
       FROM detalles_nota
       WHERE nota_id IN (
         SELECT id FROM notas_remision
         WHERE usuario_id = ? AND fecha_venta >= ? AND fecha_venta <= ?
       )
       GROUP BY tipo_hilo`,
      [req.userId, desde, hasta]
    );

    res.json({
      periodo: { desde, hasta },
      estadisticas: {
        total_ventas: totalVentas.total,
        cantidad_transacciones: totalVentas.count,
        promedio_diario: promedioDiario
      },
      productos_vendidos: productosVendidos,
      ventas_por_dia: ventasPorDia,
      distribucion_por_tipo: distribucion
    });
  } catch (error) {
    console.error('Error en reportePorPeriodo:', error);
    res.status(500).json({ error: 'Error al obtener reporte' });
  }
}

export async function reporteProductosVendidos(req, res) {
  try {
    const db = getDatabase();

    const productos = await db.all(
      `SELECT tipo_hilo, SUM(cantidad) as cantidad_total, SUM(subtotal) as monto_total
       FROM detalles_nota
       WHERE nota_id IN (SELECT id FROM notas_remision WHERE usuario_id = ?)
       GROUP BY tipo_hilo
       ORDER BY monto_total DESC`,
      [req.userId]
    );

    // Calcular porcentaje
    const totalGeneral = productos.reduce((sum, p) => sum + p.monto_total, 0);
    const productosConPorcentaje = productos.map(p => ({
      ...p,
      porcentaje: totalGeneral > 0 ? (p.monto_total / totalGeneral * 100).toFixed(2) : 0
    }));

    res.json({
      productos: productosConPorcentaje,
      total_general: totalGeneral
    });
  } catch (error) {
    console.error('Error en reporteProductosVendidos:', error);
    res.status(500).json({ error: 'Error al obtener reporte' });
  }
}

export async function reporteTendencia(req, res) {
  try {
    const { periodo = '30' } = req.query;
    const diasAtras = parseInt(periodo);

    if (isNaN(diasAtras) || diasAtras <= 0) {
      return res.status(400).json({ error: 'Período inválido' });
    }

    const db = getDatabase();

    // Calcular fecha inicial
    const ahora = new Date();
    const inicio = new Date(ahora.getTime() - diasAtras * 24 * 60 * 60 * 1000);
    const fechaInicio = inicio.toISOString().split('T')[0];

    const tendencia = await db.all(
      `SELECT fecha_venta, SUM(monto_final) as total
       FROM notas_remision
       WHERE usuario_id = ? AND fecha_venta >= ?
       GROUP BY fecha_venta
       ORDER BY fecha_venta ASC`,
      [req.userId, fechaInicio]
    );

    // Llenar fechas faltantes con 0
    const fechaMap = new Map(tendencia.map(t => [t.fecha_venta, t.total]));
    const tendenciaCompleta = [];

    const fechaActual = new Date(fechaInicio);
    while (fechaActual <= ahora) {
      const fecha = fechaActual.toISOString().split('T')[0];
      tendenciaCompleta.push({
        fecha,
        total: fechaMap.get(fecha) || 0
      });
      fechaActual.setDate(fechaActual.getDate() + 1);
    }

    // Calcular promedio
    const promedio = tendenciaCompleta.length > 0
      ? tendenciaCompleta.reduce((sum, t) => sum + t.total, 0) / tendenciaCompleta.length
      : 0;

    res.json({
      periodo: `últimos ${diasAtras} días`,
      datos: tendenciaCompleta,
      promedio: promedio.toFixed(2)
    });
  } catch (error) {
    console.error('Error en reporteTendencia:', error);
    res.status(500).json({ error: 'Error al obtener reporte' });
  }
}
