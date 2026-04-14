const express = require('express');
const router = express.Router();
const { getAdminStats, createDoctor, deleteDoctor, uploadDoctorImage } = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

let upload;
try {
    const multerConfig = require('../config/multer');
    upload = multerConfig.uploadDoctor;
} catch (e) {
    // multer not installed yet, skip
}

router.get('/stats', protect, authorize('Admin'), getAdminStats);
router.post('/doctors', protect, authorize('Admin'), createDoctor);
router.delete('/doctors/:id', protect, authorize('Admin'), deleteDoctor);

if (upload) {
    router.post('/doctors/:id/upload-image', protect, authorize('Admin'), upload.single('image'), uploadDoctorImage);
}

module.exports = router;
