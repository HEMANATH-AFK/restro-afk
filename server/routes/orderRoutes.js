const express = require('express');
const router = express.Router();
const { createOrder, getMyOrders, getOrders, updateOrderStatus, createTakeawayOrder } = require('../controllers/orderController');
const { protect, authorize } = require('../middlewares/auth');

router.post('/', protect, createOrder);
router.post('/takeaway', protect, authorize('admin'), createTakeawayOrder);
router.get('/myorders', protect, getMyOrders);
router.get('/', protect, authorize('admin', 'staff'), getOrders);
router.put('/:id/status', protect, authorize('admin', 'staff'), updateOrderStatus);

module.exports = router;
