const express = require('express');
const router = express.Router();
const { getMenu, createMenuItem, updateMenuItem, deleteMenuItem, getPopularItems, bulkUpdateMenuItems, bulkDeleteMenuItems } = require('../controllers/menuController');
const { protect, authorize } = require('../middlewares/auth');

router.get('/', getMenu);
router.get('/popular', getPopularItems);
router.post('/', protect, authorize('admin'), createMenuItem);
router.put('/bulk/update', protect, authorize('admin'), bulkUpdateMenuItems);
router.post('/bulk/delete', protect, authorize('admin'), bulkDeleteMenuItems);
router.put('/:id', protect, authorize('admin', 'staff'), updateMenuItem);
router.delete('/:id', protect, authorize('admin'), deleteMenuItem);

module.exports = router;
