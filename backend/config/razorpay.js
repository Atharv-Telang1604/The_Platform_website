const Razorpay = require('razorpay');
require('dotenv').config();

const keyId = process.env.RAZORPAY_KEY_ID || 'rzp_test_fallback_key';
const keySecret = process.env.RAZORPAY_KEY_SECRET || 'rzp_test_fallback_secret';

const razorpayInstance = new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
});

module.exports = razorpayInstance;
