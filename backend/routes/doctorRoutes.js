const express = require('express');
const router = express.Router();
const { getDoctors, updateDoctorProfile, getDoctorById, updateAvailability, markUnavailable, getAvailableSlots } = require('../controllers/doctorController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/details/:id', getDoctorById);
router.get('/', getDoctors);
router.put('/profile', protect, authorize('Doctor'), updateDoctorProfile);
router.put('/availability', protect, authorize('Doctor'), updateAvailability);
router.post('/availability/unavailable', protect, authorize('Doctor'), markUnavailable);
router.get('/:id/available-slots', getAvailableSlots);

module.exports = router;
