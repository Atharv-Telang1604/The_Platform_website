const express = require('express');
const router = express.Router();
const { getAllSpaces, getSpaceById, createSpace, updateSpacePricing } = require('../controllers/spaceController');

router.get('/', getAllSpaces);
router.get('/:id', getSpaceById);
router.post('/', createSpace);
router.patch('/:id/pricing', updateSpacePricing);

module.exports = router;