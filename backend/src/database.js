import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let db = null;

export async function initializeDatabase() {
  const dbPath = path.join(__dirname, '../data/ventas.db');
  const dbDir = path.dirname(dbPath);

  // Crear directorio si no existe
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  db = await open({
    filename: dbPath,
    driver: sqlite3.Database
  });

  await db.exec('PRAGMA foreign_keys = ON');

  await createSchema();
  console.log('✅ Base de datos inicializada:', dbPath);
  return db;
}

async function createSchema() {
  // Tabla usuarios
  await db.exec(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      email TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Tabla clientes
  await db.exec(`
    CREATE TABLE IF NOT EXISTS clientes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario_id INTEGER NOT NULL,
      nombre TEXT NOT NULL,
      telefono TEXT,
      domicilio TEXT,
      ciudad TEXT,
      estado_cliente TEXT DEFAULT 'activo',
      fecha_registro DATE DEFAULT CURRENT_DATE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
    );
  `);

  // Tabla notas_remision
  await db.exec(`
    CREATE TABLE IF NOT EXISTS notas_remision (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario_id INTEGER NOT NULL,
      cliente_id INTEGER NOT NULL,
      numero_nota INTEGER NOT NULL UNIQUE,
      fecha_venta DATE NOT NULL,
      estado_pago TEXT DEFAULT 'no_pagado',
      monto_total DECIMAL(10,2) NOT NULL,
      descuento_aplicado DECIMAL(10,2) DEFAULT 0,
      monto_final DECIMAL(10,2) NOT NULL,
      metodo_pago TEXT,
      notas TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
      FOREIGN KEY(cliente_id) REFERENCES clientes(id) ON DELETE CASCADE
    );
  `);

  // Tabla detalles_nota
  await db.exec(`
    CREATE TABLE IF NOT EXISTS detalles_nota (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nota_id INTEGER NOT NULL,
      tipo_hilo TEXT NOT NULL,
      cantidad REAL NOT NULL,
      precio_unitario DECIMAL(10,2) NOT NULL,
      subtotal DECIMAL(10,2) NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(nota_id) REFERENCES notas_remision(id) ON DELETE CASCADE
    );
  `);

  // Tabla pagos
  await db.exec(`
    CREATE TABLE IF NOT EXISTS pagos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nota_id INTEGER NOT NULL,
      monto_pagado DECIMAL(10,2) NOT NULL,
      metodo_pago TEXT NOT NULL,
      fecha_pago DATE NOT NULL,
      referencia TEXT,
      notas TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(nota_id) REFERENCES notas_remision(id) ON DELETE CASCADE
    );
  `);

  // Tabla configuracion_descuentos
  await db.exec(`
    CREATE TABLE IF NOT EXISTS configuracion_descuentos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario_id INTEGER NOT NULL,
      cliente_id INTEGER,
      tipo_hilo TEXT,
      cantidad_minima REAL NOT NULL,
      porcentaje_descuento DECIMAL(5,2) NOT NULL,
      activo INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
      FOREIGN KEY(cliente_id) REFERENCES clientes(id) ON DELETE SET NULL
    );
  `);

  // Tabla historial_sincronizacion
  await db.exec(`
    CREATE TABLE IF NOT EXISTS historial_sincronizacion (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      dispositivo_id TEXT NOT NULL,
      ultima_sincronizacion DATETIME,
      estado TEXT DEFAULT 'exitoso',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Crear índices para optimización
  await db.exec(`
    CREATE INDEX IF NOT EXISTS idx_usuario_id ON clientes(usuario_id);
    CREATE INDEX IF NOT EXISTS idx_nota_usuario ON notas_remision(usuario_id);
    CREATE INDEX IF NOT EXISTS idx_nota_cliente ON notas_remision(cliente_id);
    CREATE INDEX IF NOT EXISTS idx_nota_fecha ON notas_remision(fecha_venta);
    CREATE INDEX IF NOT EXISTS idx_pago_nota ON pagos(nota_id);
  `);

  console.log('✅ Esquema de base de datos creado/verificado');
}

export function getDatabase() {
  if (!db) {
    throw new Error('Base de datos no inicializada. Llama a initializeDatabase() primero.');
  }
  return db;
}

export async function closeDatabase() {
  if (db) {
    await db.close();
    console.log('✅ Base de datos cerrada');
  }
}
