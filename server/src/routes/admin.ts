import { Router } from 'express';
import { dashboard, listUsers, listOrders, listProductsAdmin } from '../controllers/adminController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.get('/dashboard', authenticate, authorize('admin'), dashboard);
router.get('/users', authenticate, authorize('admin'), listUsers);
router.get('/orders', authenticate, authorize('admin'), listOrders);
router.get('/products', authenticate, authorize('admin'), listProductsAdmin);

export default router;
