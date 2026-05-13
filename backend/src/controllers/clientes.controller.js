import { getDatabase } from '../database.js';
import { validateClienteNombre, validateTelefono, validateDescuento } from '../middleware/validator.js';

export async function getClientes(req, res) {
  try {
    const db = getDatabase();

    // Obtener clientes con sus totales calculados
    const clientes = await db.all(`
      SELECT
        c.*,
        COALESCE(COUNT(nr.id), 0) as total_ventas,
        COALESCE(SUM(CASE
          WHEN nr.estado_pago IN ('no_pagado', 'pendiente_de_completar')
          THEN nr.monto_final - COALESCE((
            SELECT SUM(monto_pagado) FROM pagos WHERE nota_id = nr.id
          ), 0)
          ELSE 0
        END), 0) as saldo_pendiente
      FROM clientes c
      LEFT JOIN notas_remision nr ON c.id = nr.cliente_id AND nr.usuario_id = c.usuario_id
      WHERE c.usuario_id = ?
      GROUP BY c.id
      ORDER BY c.nombre ASC
    `, [req.userId]);

    res.json({ clientes });
  } catch (error) {
    console.error('Error en getClientes:', error);
    res.status(500).json({ error: 'Error al obtener clientes' });
  }
}

export async function getClienteById(req, res) {
  try {
    const { id } = req.params;
    const db = getDatabase();

    const cliente = await db.get(
      'SELECT * FROM clientes WHERE id = ? AND usuario_id = ?',
      [id, req.userId]
    );

    if (!cliente) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }

    // Obtener datos adicionales
    const ventasCount = await db.get(
      'SELECT COUNT(*) as count FROM notas_remision WHERE cliente_id = ?',
      [id]
    );

    const saldoPendiente = await db.get(`
      SELECT COALESCE(SUM(
        nr.monto_final - COALESCE((
          SELECT SUM(monto_pagado) FROM pagos WHERE nota_id = nr.id
        ), 0)
      ), 0) as saldo
      FROM notas_remision nr
      WHERE nr.cliente_id = ? AND nr.estado_pago IN ('no_pagado', 'pendiente_de_completar')
    `, [id]);

    res.json({
      cliente: {
        ...cliente,
        total_ventas: ventasCount.count,
        saldo_pendiente: saldoPendiente.saldo
      }
    });
  } catch (error) {
    console.error('Error en getClienteById:', error);
    res.status(500).json({ error: 'Error al obtener cliente' });
  }
}

export async function createCliente(req, res) {
  try {
    const { nombre, telefono, domicilio, ciudad, descuento_personalizado } = req.body;

    if (!validateClienteNombre(nombre)) {
      return res.status(400).json({ error: 'Nombre de cliente inválido' });
    }

    if (telefono && !validateTelefono(telefono)) {
      return res.status(400).json({ error: 'Teléfono inválido' });
    }

    const db = getDatabase();

    const result = await db.run(
      `INSERT INTO clientes (usuario_id, nombre, telefono, domicilio, ciudad)
       VALUES (?, ?, ?, ?, ?)`,
      [req.userId, nombre, telefono || null, domicilio || null, ciudad || null]
    );

    // Si tiene descuento personalizado, crear registro
    if (descuento_personalizado && validateDescuento(descuento_personalizado)) {
      await db.run(
        `INSERT INTO configuracion_descuentos
         (usuario_id, cliente_id, cantidad_minima, porcentaje_descuento)
         VALUES (?, ?, ?, ?)`,
        [req.userId, result.lastID, 0, descuento_personalizado]
      );
    }

    res.status(201).json({
      cliente: {
        id: result.lastID,
        usuario_id: req.userId,
        nombre,
        telefono: telefono || null,
        domicilio: domicilio || null,
        ciudad: ciudad || null,
        estado_cliente: 'activo',
        fecha_registro: new Date().toISOString().split('T')[0]
      }
    });
  } catch (error) {
    console.error('Error en createCliente:', error);
    res.status(500).json({ error: 'Error al crear cliente' });
  }
}

export async function updateCliente(req, res) {
  try {
    const { id } = req.params;
    const { nombre, telefono, domicilio, ciudad, estado_cliente } = req.body;

    const db = getDatabase();

    // Verificar que el cliente pertenece al usuario
    const cliente = await db.get(
      'SELECT id FROM clientes WHERE id = ? AND usuario_id = ?',
      [id, req.userId]
    );

    if (!cliente) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }

    if (nombre && !validateClienteNombre(nombre)) {
      return res.status(400).json({ error: 'Nombre de cliente inválido' });
    }

    await db.run(
      `UPDATE clientes
       SET nombre = COALESCE(?, nombre),
           telefono = COALESCE(?, telefono),
           domicilio = COALESCE(?, domicilio),
           ciudad = COALESCE(?, ciudad),
           estado_cliente = COALESCE(?, estado_cliente),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [nombre, telefono, domicilio, ciudad, estado_cliente, id]
    );

    const clienteActualizado = await db.get('SELECT * FROM clientes WHERE id = ?', [id]);

    res.json({ cliente: clienteActualizado });
  } catch (error) {
    console.error('Error en updateCliente:', error);
    res.status(500).json({ error: 'Error al actualizar cliente' });
  }
}

export async function deleteCliente(req, res) {
  try {
    const { id } = req.params;
    const db = getDatabase();

    // Verificar que el cliente pertenece al usuario
    const cliente = await db.get(
      'SELECT id FROM clientes WHERE id = ? AND usuario_id = ?',
      [id, req.userId]
    );

    if (!cliente) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }

    // Verificar que no tenga ventas
    const ventas = await db.get(
      'SELECT COUNT(*) as count FROM notas_remision WHERE cliente_id = ?',
      [id]
    );

    if (ventas.count > 0) {
      return res.status(400).json({
        error: 'No se puede eliminar cliente con ventas registradas'
      });
    }

    await db.run('DELETE FROM clientes WHERE id = ?', [id]);

    res.json({ message: 'Cliente eliminado correctamente' });
  } catch (error) {
    console.error('Error en deleteCliente:', error);
    res.status(500).json({ error: 'Error al eliminar cliente' });
  }
}
