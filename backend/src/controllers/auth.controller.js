import bcrypt from 'bcryptjs';
import { getDatabase } from '../database.js';
import { generateToken } from '../middleware/auth.js';
import { validateUsername, validatePassword, validateEmail } from '../middleware/validator.js';

export async function login(req, res) {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username y password son requeridos' });
    }

    const db = getDatabase();
    const user = await db.get('SELECT * FROM usuarios WHERE username = ?', [username]);

    if (!user) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    const token = generateToken(user.id);

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email
      }
    });
  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ error: 'Error al iniciar sesión' });
  }
}

export async function register(req, res) {
  try {
    const { username, password, email } = req.body;

    if (!validateUsername(username)) {
      return res.status(400).json({
        error: 'Username debe tener 3-20 caracteres, solo alfanuméricos y underscore'
      });
    }

    if (!validatePassword(password)) {
      return res.status(400).json({
        error: 'Password debe tener mínimo 6 caracteres'
      });
    }

    if (!validateEmail(email)) {
      return res.status(400).json({ error: 'Email inválido' });
    }

    const db = getDatabase();

    // Verificar que username no exista
    const existingUser = await db.get('SELECT id FROM usuarios WHERE username = ?', [username]);
    if (existingUser) {
      return res.status(400).json({ error: 'El username ya está en uso' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Crear usuario
    const result = await db.run(
      'INSERT INTO usuarios (username, password, email) VALUES (?, ?, ?)',
      [username, hashedPassword, email || null]
    );
    console.log('Usuario registrado con ID:', result.lastID);

    const token = generateToken(result.lastID);

    res.status(201).json({
      token,
      user: {
        id: result.lastID,
        username,
        email: email || null
      }
    });
  } catch (error) {
    console.error('Error en register:', error);
    res.status(500).json({ error: 'Error al registrar usuario' });
  }
}

export async function verifyToken(req, res) {
  res.json({
    valid: true,
    userId: req.userId
  });
}
