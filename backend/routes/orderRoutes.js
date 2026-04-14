const express = require('express');
const router = express.Router();
const { createOrder, verifyOrder, getMyOrders, getAllOrders } = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.post('/create', protect, createOrder);
router.post('/verify', protect, verifyOrder);
router.get('/my', protect, getMyOrders);
router.get('/all', protect, authorize('Admin'), getAllOrders);

module.exports = router;
