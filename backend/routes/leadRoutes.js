const express = require('express');
const router = express.Router();
const { getLeads, createLead, updateLeadStatus, deleteLead } = require('../controllers/leadController');

router.get('/', getLeads);
router.post('/', createLead);
router.patch('/:id/status', updateLeadStatus);
router.delete('/:id', deleteLead);

module.exports = router;
