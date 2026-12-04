const express = require('express');
const router = express.Router();
const { createOrder, handleRazorpayWebhook, getMyBookings, verifyPayment, testNotification } = require('../controllers/paymentController');
const { protect, protectOptional } = require('../middleware/authMiddleware');

router.post('/create-order', protectOptional, createOrder);
router.post('/verify', protectOptional, verifyPayment);
router.post('/test-notification', testNotification);
router.post('/webhook', handleRazorpayWebhook);
router.get('/my-bookings', protect, getMyBookings);

module.exports = router;
