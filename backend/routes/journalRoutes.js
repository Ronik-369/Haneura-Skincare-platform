const express = require('express');
const router = express.Router();
const { getJournals, createJournal, deleteJournal, approveJournal } = require('../controllers/journalController');
const { protect, optionalProtect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/', optionalProtect, getJournals);
router.post('/', protect, authorize('Doctor'), createJournal);
router.put('/:id/approve', protect, authorize('Admin'), approveJournal);
router.delete('/:id', protect, authorize('Doctor', 'Admin'), deleteJournal);

module.exports = router;
