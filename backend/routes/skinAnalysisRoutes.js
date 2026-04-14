const express = require('express');
const router = express.Router();
const { analyzeSkinHandler } = require('../controllers/skinAnalysisController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.post('/', protect, authorize('User'), analyzeSkinHandler);

module.exports = router;
