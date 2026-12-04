const express = require('express');
const router = express.Router();
const {
  cancelBooking,
  rescheduleBooking,
  getAllBookings,
  getPublicBookedSlots,
  updateBookingStatus,
} = require('../controllers/bookingController');
const { protect } = require('../middleware/authMiddleware');

// Public / User Schedule Route (No candidate name/contact - privacy preserved)
router.get('/schedule', getPublicBookedSlots);

// Admin Routes (Full details with candidate name, email, phone)
router.get('/admin/all', getAllBookings);
router.patch('/admin/:id/status', updateBookingStatus);

// Client Routes
router.post('/:id/cancel', protect, cancelBooking);
router.post('/:id/reschedule', protect, rescheduleBooking);

module.exports = router;
