const express = require('express');
const router = express.Router();
const { getFAQs, createFAQ, deleteFAQ } = require('../controllers/faqController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/', getFAQs);
router.post('/', protect, authorize('Admin'), createFAQ);
router.delete('/:id', protect, authorize('Admin'), deleteFAQ);

module.exports = router;
