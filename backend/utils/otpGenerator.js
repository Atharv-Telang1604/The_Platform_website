// backend/utils/otpGenerator.js
const crypto = require('crypto');

/**
 * Generates a cryptographically secure numeric OTP of specified length (default 6 digits)
 * @param {number} length - Length of the OTP (default: 6)
 * @returns {string} - Secure OTP string
 */
const generateSecureOTP = (length = 6) => {
    const digits = '0123456789';
    let otp = '';

    // Generate random bytes using crypto API
    const randomBytes = crypto.randomBytes(length);

    for (let i = 0; i < length; i++) {
        // Map random byte to index in digits string
        const randomIndex = randomBytes[i] % digits.length;
        otp += digits[randomIndex];
    }

    return otp;
};

module.exports = { generateSecureOTP };