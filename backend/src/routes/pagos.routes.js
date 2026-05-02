import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import {
  getPagos,
  registrarPago,
  getSaldoPendiente
} from '../controllers/pagos.controller.js';

const router = express.Router();

router.use(authMiddleware);

router.get('/', getPagos);
router.get('/saldo/pendiente', getSaldoPendiente);
router.post('/', registrarPago);

export default router;
