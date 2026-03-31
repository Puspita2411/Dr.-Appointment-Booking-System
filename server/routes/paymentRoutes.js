const express = require('express');
const router = express.Router();
const { createOrder, verifyPayment, mockPay } = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');

// All payment routes require authentication
router.use(protect);

router.post('/create-order', createOrder);
router.post('/verify', verifyPayment);
router.post('/mock-pay', mockPay); // Dev mode: instant payment without Razorpay

module.exports = router;
