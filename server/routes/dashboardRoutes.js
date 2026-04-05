const express = require('express');
const { getDashboardStats } = require('../controllers/dashboardController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Protect and authorize routes
router.use(protect);
router.use(authorize('Analyst', 'Admin'));

router.route('/').get(getDashboardStats);

module.exports = router;
