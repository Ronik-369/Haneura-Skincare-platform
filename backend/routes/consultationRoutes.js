const express = require('express');
const router = express.Router();
const { bookConsultation, getUserConsultations, getDoctorConsultations, getAllConsultations, updateConsultationStatus } = require('../controllers/consultationController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.post('/', protect, bookConsultation);
router.get('/user', protect, getUserConsultations);
router.get('/all', protect, authorize('Admin'), getAllConsultations);
router.get('/', protect, authorize('Doctor'), getDoctorConsultations);
router.put('/:id', protect, authorize('Doctor'), updateConsultationStatus);

module.exports = router;
