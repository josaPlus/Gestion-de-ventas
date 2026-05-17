import { getDatabase } from '../database.js';
import {
  validateCantidad,
  validatePrecio,
  validateEstadoPago,
  validateMetodoPago,
  validateTipoHilo
} from '../middleware/validator.js';

export async function getProxNumeroNota(req, res) {
  try {
    const db = getDatabase();

    const result = await db.get(
      'SELECT MAX(numero_nota) as maxNota FROM notas_remision WHERE usuario_id = ?',
      [req.userId]
    );

    const proximoNumero = (result.maxNota || 0) + 1;

    res.json({ proximoNumero });
  } catch (error) {
    console.error('Error en getProxNumeroNota:', error);
    res.status(500).json({ error: 'Error al obtener número de nota' });
  }
}

export async function getNotas(req, res) {
  try {
    const { clienteId, estadoPago, desde, hasta } = req.query;
    const db = getDatabase();

    let query = `SELECT
      nr.*,
      COALESCE((SELECT SUM(monto_pagado) FROM pagos WHERE nota_id = nr.id), 0) AS total_pagado,
      nr.monto_final - COALESCE((SELECT SUM(monto_pagado) FROM pagos WHERE nota_id = nr.id), 0) AS monto_pendiente
    FROM notas_remision nr
    WHERE nr.usuario_id = ?`;
    const params = [req.userId];

    if (clienteId) {
      query += ' AND nr.cliente_id = ?';
      params.push(clienteId);
    }

    if (estadoPago) {
      query += ' AND nr.estado_pago = ?';
      params.push(estadoPago);
    }

    if (desde) {
      query += ' AND nr.fecha_venta >= ?';
      params.push(desde);
    }

    if (hasta) {
      query += ' AND nr.fecha_venta <= ?';
      params.push(hasta);
    }

    query += ' ORDER BY nr.fecha_venta DESC, nr.numero_nota DESC';

    const notas = await db.all(query, params);

    // Enriquecer notas con sus detalles
    if (notas.length > 0) {
      const notaIds = notas.map(n => n.id);
      const placeholders = notaIds.map(() => '?').join(',');
      const detalles = await db.all(
        `SELECT * FROM detalles_nota WHERE nota_id IN (${placeholders})`,
        notaIds
      );

      // Agrupar detalles por nota_id
      const detallesPorNota = {};
      for (const d of detalles) {
        if (!detallesPorNota[d.nota_id]) {
          detallesPorNota[d.nota_id] = [];
        }
        detallesPorNota[d.nota_id].push(d);
      }

      // Asignar detalles a cada nota
      for (const nota of notas) {
        nota.detalles = detallesPorNota[nota.id] || [];
      }
    }

    res.json({ notas });
  } catch (error) {
    console.error('Error en getNotas:', error);
    res.status(500).json({ error: 'Error al obtener notas' });
  }
}

export async function getNotaById(req, res) {
  try {
    const { id } = req.params;
    const db = getDatabase();

    const nota = await db.get(
      `SELECT
        nr.*,
        COALESCE((SELECT SUM(monto_pagado) FROM pagos WHERE nota_id = nr.id), 0) AS total_pagado,
        nr.monto_final - COALESCE((SELECT SUM(monto_pagado) FROM pagos WHERE nota_id = nr.id), 0) AS monto_pendiente
      FROM notas_remision nr
      WHERE nr.id = ? AND nr.usuario_id = ?`,
      [id, req.userId]
    );

    if (!nota) {
      return res.status(404).json({ error: 'Nota no encontrada' });
    }

    const detalles = await db.all(
      'SELECT * FROM detalles_nota WHERE nota_id = ?',
      [id]
    );

    const cliente = await db.get('SELECT * FROM clientes WHERE id = ?', [nota.cliente_id]);

    res.json({
      nota: {
        ...nota,
        cliente,
        detalles
      }
    });
  } catch (error) {
    console.error('Error en getNotaById:', error);
    res.status(500).json({ error: 'Error al obtener nota' });
  }
}

export async function createNota(req, res) {
  try {
    const { clienteId, numeroNota, fechaVenta, estadoPago, metodoPago, notas, detalles } = req.body;

    if (!clienteId || !numeroNota || !fechaVenta || !detalles || detalles.length === 0) {
      return res.status(400).json({ error: 'Faltan datos requeridos' });
    }

    if (!validateEstadoPago(estadoPago)) {
      return res.status(400).json({ error: 'Estado de pago inválido' });
    }

    if (estadoPago === 'pagado' && !validateMetodoPago(metodoPago)) {
      return res.status(400).json({ error: 'Método de pago inválido' });
    }

    const db = getDatabase();

    // Verificar que cliente existe y pertenece al usuario
    const cliente = await db.get(
      'SELECT id FROM clientes WHERE id = ? AND usuario_id = ?',
      [clienteId, req.userId]
    );

    if (!cliente) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }

    // Validar detalles
    let montoTotal = 0;
    for (const detalle of detalles) {
      if (!validateTipoHilo(detalle.tipo_hilo)) {
        return res.status(400).json({ error: `Tipo de hilo inválido: ${detalle.tipo_hilo}` });
      }
      if (!validateCantidad(detalle.cantidad)) {
        return res.status(400).json({ error: 'Cantidad inválida' });
      }
      if (!validatePrecio(detalle.precio_unitario)) {
        return res.status(400).json({ error: 'Precio unitario inválido' });
      }

      const subtotal = detalle.cantidad * detalle.precio_unitario;
      montoTotal += subtotal;
    }

    // Calcular descuento
    const descuentoAplicado = 0; // TODO: implementar lógica de descuentos
    const montoFinal = montoTotal - descuentoAplicado;

    // Crear nota en transacción
    const result = await db.run(
      `INSERT INTO notas_remision
       (usuario_id, cliente_id, numero_nota, fecha_venta, estado_pago, monto_total, descuento_aplicado, monto_final, metodo_pago, notas)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [req.userId, clienteId, numeroNota, fechaVenta, estadoPago, montoTotal, descuentoAplicado, montoFinal, metodoPago || null, notas || null]
    );

    const notaId = result.lastID;

    // Insertar detalles
    for (const detalle of detalles) {
      const subtotal = detalle.cantidad * detalle.precio_unitario;
      await db.run(
        `INSERT INTO detalles_nota (nota_id, tipo_hilo, cantidad, precio_unitario, subtotal)
         VALUES (?, ?, ?, ?, ?)`,
        [notaId, detalle.tipo_hilo, detalle.cantidad, detalle.precio_unitario, subtotal]
      );
    }

    // Si está pagada, registrar pago
    if (estadoPago === 'pagado') {
      await db.run(
        `INSERT INTO pagos (nota_id, monto_pagado, metodo_pago, fecha_pago)
         VALUES (?, ?, ?, ?)`,
        [notaId, montoFinal, metodoPago, fechaVenta]
      );
    }

    res.status(201).json({
      nota: {
        id: notaId,
        numero_nota: numeroNota,
        cliente_id: clienteId,
        fecha_venta: fechaVenta,
        monto_final: montoFinal,
        estado_pago: estadoPago
      }
    });
  } catch (error) {
    console.error('Error en createNota:', error);
    res.status(500).json({ error: 'Error al crear nota de remisión' });
  }
}

export async function updateNota(req, res) {
  try {
    const { id } = req.params;
    const { estadoPago, notas, metodoPago } = req.body;

    const db = getDatabase();

    const nota = await db.get(
      'SELECT * FROM notas_remision WHERE id = ? AND usuario_id = ?',
      [id, req.userId]
    );

    if (!nota) {
      return res.status(404).json({ error: 'Nota no encontrada' });
    }

    if (nota.estado_pago === 'pagado') {
      return res.status(400).json({ error: 'No se puede editar una nota pagada' });
    }

    if (estadoPago && !validateEstadoPago(estadoPago)) {
      return res.status(400).json({ error: 'Estado de pago inválido' });
    }

    // Si se cambia a 'pagado', validar y registrar pago
    if (estadoPago === 'pagado' && nota.estado_pago !== 'pagado') {
      if (!validateMetodoPago(metodoPago)) {
        return res.status(400).json({ error: 'Método de pago inválido' });
      }

      // Calcular saldo pendiente actual
      const pagosAnteriores = await db.get(
        'SELECT COALESCE(SUM(monto_pagado), 0) as totalPagado FROM pagos WHERE nota_id = ?',
        [id]
      );

      const saldoPendiente = nota.monto_final - pagosAnteriores.totalPagado;

      // Si hay saldo pendiente, registrar el pago
      if (saldoPendiente > 0) {
        await db.run(
          `INSERT INTO pagos (nota_id, monto_pagado, metodo_pago, fecha_pago, notas)
           VALUES (?, ?, ?, ?, ?)`,
          [id, saldoPendiente, metodoPago, new Date().toISOString().split('T')[0], 'Pago registrado desde edición de venta']
        );
      }
    }

    await db.run(
      'UPDATE notas_remision SET estado_pago = COALESCE(?, estado_pago), notas = COALESCE(?, notas), updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [estadoPago || null, notas || null, id]
    );

    const notaActualizada = await db.get(
      `SELECT
        nr.*,
        COALESCE((SELECT SUM(monto_pagado) FROM pagos WHERE nota_id = nr.id), 0) AS total_pagado,
        nr.monto_final - COALESCE((SELECT SUM(monto_pagado) FROM pagos WHERE nota_id = nr.id), 0) AS monto_pendiente
      FROM notas_remision nr
      WHERE nr.id = ?`,
      [id]
    );

    res.json({ nota: notaActualizada });
  } catch (error) {
    console.error('Error en updateNota:', error);
    res.status(500).json({ error: 'Error al actualizar nota' });
  }
}

export async function deleteNota(req, res) {
  try {
    const { id } = req.params;
    const db = getDatabase();

    const nota = await db.get(
      'SELECT * FROM notas_remision WHERE id = ? AND usuario_id = ?',
      [id, req.userId]
    );

    if (!nota) {
      return res.status(404).json({ error: 'Nota no encontrada' });
    }

    if (nota.estado_pago === 'pagado') {
      return res.status(400).json({ error: 'No se puede eliminar una nota pagada' });
    }

    await db.run('DELETE FROM notas_remision WHERE id = ?', [id]);

    res.json({ message: 'Nota eliminada correctamente' });
  } catch (error) {
    console.error('Error en deleteNota:', error);
    res.status(500).json({ error: 'Error al eliminar nota' });
  }
}
