const express = require('express');
const router = express.Router();
const { createReservation, getMyReservations, getAllReservations, updateReservationStatus, createAdminReservation } = require('../controllers/reservationController');
const { protect, authorize } = require('../middlewares/auth');

router.post('/', protect, createReservation);
router.post('/admin', protect, authorize('admin', 'staff'), createAdminReservation);
router.get('/myreservations', protect, getMyReservations);
router.get('/', protect, authorize('admin'), getAllReservations);
router.put('/:id/status', protect, authorize('admin'), updateReservationStatus);

module.exports = router;
