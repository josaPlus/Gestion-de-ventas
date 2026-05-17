import { getDatabase } from '../database.js';
import { validatePrecio, validateMetodoPago } from '../middleware/validator.js';

export async function getPagos(req, res) {
  try {
    const { clienteId, desde, hasta } = req.query;
    const db = getDatabase();

    let query = `
      SELECT p.*, nr.numero_nota, c.nombre as cliente_nombre
      FROM pagos p
      JOIN notas_remision nr ON p.nota_id = nr.id
      JOIN clientes c ON nr.cliente_id = c.id
      WHERE nr.usuario_id = ?
    `;
    const params = [req.userId];

    if (clienteId) {
      query += ' AND nr.cliente_id = ?';
      params.push(clienteId);
    }

    if (desde) {
      query += ' AND p.fecha_pago >= ?';
      params.push(desde);
    }

    if (hasta) {
      query += ' AND p.fecha_pago <= ?';
      params.push(hasta);
    }

    query += ' ORDER BY p.fecha_pago DESC';

    const pagos = await db.all(query, params);

    res.json({ pagos });
  } catch (error) {
    console.error('Error en getPagos:', error);
    res.status(500).json({ error: 'Error al obtener pagos' });
  }
}

export async function registrarPago(req, res) {
  try {
    const { notaId, montoPagado, metodoPago, fechaPago, referencia, notas } = req.body;

    if (!notaId || !montoPagado || !metodoPago || !fechaPago) {
      return res.status(400).json({ error: 'Faltan datos requeridos' });
    }

    if (!validatePrecio(montoPagado)) {
      return res.status(400).json({ error: 'Monto pagado inválido' });
    }

    if (!validateMetodoPago(metodoPago)) {
      return res.status(400).json({ error: 'Método de pago inválido' });
    }

    const db = getDatabase();

    // Verificar nota existe y pertenece al usuario
    const nota = await db.get(
      'SELECT * FROM notas_remision WHERE id = ? AND usuario_id = ?',
      [notaId, req.userId]
    );

    if (!nota) {
      return res.status(404).json({ error: 'Nota no encontrada' });
    }

    // Calcular saldo pendiente
    const pagosAnteriores = await db.get(
      'SELECT COALESCE(SUM(monto_pagado), 0) as totalPagado FROM pagos WHERE nota_id = ?',
      [notaId]
    );

    const saldoPendiente = nota.monto_final - pagosAnteriores.totalPagado;

    if (montoPagado > saldoPendiente) {
      return res.status(400).json({
        error: `Monto pagado no puede ser mayor que saldo pendiente (${saldoPendiente})`
      });
    }

    // Registrar pago
    const result = await db.run(
      `INSERT INTO pagos (nota_id, monto_pagado, metodo_pago, fecha_pago, referencia, notas)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [notaId, montoPagado, metodoPago, fechaPago, referencia || null, notas || null]
    );

    // Actualizar estado de pago de la nota
    const nuevoSaldo = saldoPendiente - montoPagado;
    const totalPagadoFinal = pagosAnteriores.totalPagado + montoPagado;
    let nuevoEstado;

    if (nuevoSaldo <= 0) {
      nuevoEstado = 'pagado';
    } else if (totalPagadoFinal > 0) {
      nuevoEstado = 'pendiente_de_completar';
    } else {
      nuevoEstado = 'no_pagado';
    }

    await db.run(
      'UPDATE notas_remision SET estado_pago = ? WHERE id = ?',
      [nuevoEstado, notaId]
    );

    res.status(201).json({
      pago: {
        id: result.lastID,
        nota_id: notaId,
        monto_pagado: montoPagado,
        metodo_pago: metodoPago,
        fecha_pago: fechaPago
      }
    });
  } catch (error) {
    console.error('Error en registrarPago:', error);
    res.status(500).json({ error: 'Error al registrar pago' });
  }
}

export async function getSaldoPendiente(req, res) {
  try {
    const { clienteId } = req.query;
    const db = getDatabase();

    let query = `
      SELECT
        c.id as cliente_id,
        c.nombre as nombre_cliente,
        c.telefono,
        COALESCE(SUM(nr.monto_final), 0) as monto_total,
        COALESCE(SUM(CASE
          WHEN nr.estado_pago IN ('no_pagado', 'pendiente_de_completar')
          THEN nr.monto_final - COALESCE((
            SELECT SUM(monto_pagado) FROM pagos WHERE nota_id = nr.id
          ), 0)
          ELSE 0
        END), 0) as monto_pendiente,
        MAX(nr.fecha_venta) as ultima_compra
      FROM clientes c
      LEFT JOIN notas_remision nr ON c.id = nr.cliente_id
      WHERE c.usuario_id = ?
    `;
    const params = [req.userId];

    if (clienteId) {
      query += ' AND c.id = ?';
      params.push(clienteId);
    }

    query += ' GROUP BY c.id';
    query += ' HAVING monto_pendiente > 0';
    query += ' ORDER BY monto_pendiente DESC';

    const saldos = await db.all(query, params);

    // Calcular días sin pagar
    const ahora = new Date();
    const saldosConDias = saldos.map(s => {
      const diasSinPagar = s.ultima_compra ? Math.floor((ahora - new Date(s.ultima_compra)) / (1000 * 60 * 60 * 24)) : 0;
      return {
        ...s,
        dias_sin_pagar: diasSinPagar
      };
    });

    res.json({ saldos: saldosConDias });
  } catch (error) {
    console.error('Error en getSaldoPendiente:', error);
    res.status(500).json({ error: 'Error al obtener saldos pendientes' });
  }
}
