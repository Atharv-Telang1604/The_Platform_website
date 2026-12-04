const express = require('express');
const router = express.Router();
const { register, login, adminLogin, adminRegister, sendOTP, verifyOTP, googleLogin, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

router.post('/register', register);
router.post('/login', login);
router.post('/admin-login', adminLogin);
router.post('/admin-register', adminRegister);
router.post('/send-otp', sendOTP);
router.post('/verify-otp', verifyOTP);
router.post('/google-login', googleLogin);
router.get('/me', protect, getMe);

module.exports = router;

