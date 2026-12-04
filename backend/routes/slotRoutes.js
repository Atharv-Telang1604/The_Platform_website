const express = require('express');
const router = express.Router();
const {
  getAvailableSlotsByDate,
  getBlockedSlots,
  createBlockedSlot,
  deleteBlockedSlot,
} = require('../controllers/slotController');

router.get('/availability', getAvailableSlotsByDate);
router.get('/blocked', getBlockedSlots);
router.post('/block', createBlockedSlot);
router.delete('/block/:id', deleteBlockedSlot);

module.exports = router;