import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import {
  reportePorCliente,
  reportePorPeriodo,
  reporteProductosVendidos,
  reporteTendencia
} from '../controllers/reportes.controller.js';

const router = express.Router();

router.use(authMiddleware);

router.get('/cliente/:clienteId', reportePorCliente);
router.get('/periodo', reportePorPeriodo);
router.get('/productos', reporteProductosVendidos);
router.get('/tendencia', reporteTendencia);

export default router;
