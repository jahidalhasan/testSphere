import { Router } from 'express';
import { getCart, addToCart, updateCartItem, removeCartItem } from '../controllers/cartController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/', authenticate, getCart);
router.post('/items', authenticate, addToCart);
router.patch('/items/:id', authenticate, updateCartItem);
router.delete('/items/:id', authenticate, removeCartItem);

export default router;
