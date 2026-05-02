import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import {
  getProxNumeroNota,
  getNotas,
  getNotaById,
  createNota,
  updateNota,
  deleteNota
} from '../controllers/ventas.controller.js';

const router = express.Router();

router.use(authMiddleware);

router.get('/proximo-numero', getProxNumeroNota);
router.get('/', getNotas);
router.get('/:id', getNotaById);
router.post('/', createNota);
router.put('/:id', updateNota);
router.delete('/:id', deleteNota);

export default router;
