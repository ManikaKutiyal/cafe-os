const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { getOwnerDashboardStats } = require('../controllers/dashboardController');

// GET /api/dashboard/stats - Protected route for owner stats
router.get('/stats', authMiddleware, getOwnerDashboardStats);

module.exports = router;
