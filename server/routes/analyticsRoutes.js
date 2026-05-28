const express = require('express');
const router = express.Router();
const { getMenuAnalytics } = require('../controllers/analyticsController');
const { protect, authorize } = require('../middlewares/auth');

router.get('/menu', protect, authorize('admin'), getMenuAnalytics);

module.exports = router;
