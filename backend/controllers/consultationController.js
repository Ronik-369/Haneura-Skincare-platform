const Consultation = require('../models/Consultation');
const Doctor = require('../models/Doctor');
const User = require('../models/User');

const bookConsultation = async (req, res) => {
    try {
        const { doctorId, consultationType, date, time } = req.body;
        if (!doctorId || !consultationType || !date || !time) {
            return res.status(400).json({ message: 'Please provide all required fields' });
        }
        const doctor = await Doctor.findById(doctorId);
        if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

        // Check if doctor marked this slot as unavailable
        const dateObj = new Date(date);
        const isUnavailable = doctor.availability?.unavailableDates?.some(ud => {
            return new Date(ud.date).toDateString() === dateObj.toDateString();
        });
        if (isUnavailable) {
            const unavailableEntry = doctor.availability.unavailableDates.find(ud =>
                new Date(ud.date).toDateString() === dateObj.toDateString()
            );
            return res.status(400).json({
                message: `Dr. ${doctor.name} is not available on ${date}.`,
                reason: unavailableEntry?.reason || 'Doctor is unavailable on this date.',
                unavailable: true
            });
        }

        const consultation = await Consultation.create({ userId: req.user._id, doctorId, consultationType, date, time, patientNote: req.body.note || '' });
        await consultation.populate('doctorId', 'name specialization consultationFee');
        res.status(201).json(consultation);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getUserConsultations = async (req, res) => {
    try {
        const consultations = await Consultation.find({ userId: req.user._id })
            .populate('doctorId', 'name specialization email profileImage consultationFee')
            .sort({ createdAt: -1 });
        res.json(consultations);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getDoctorConsultations = async (req, res) => {
    try {
        const consultations = await Consultation.find({ doctorId: req.user._id })
            .populate('userId', 'name email')
            .sort({ createdAt: -1 });
        res.json(consultations);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getAllConsultations = async (req, res) => {
    try {
        const consultations = await Consultation.find({})
            .populate('userId', 'name email')
            .populate('doctorId', 'name specialization')
            .sort({ createdAt: -1 });
        res.json(consultations);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateConsultationStatus = async (req, res) => {
    try {
        const consultation = await Consultation.findById(req.params.id);
        if (!consultation) return res.status(404).json({ message: 'Consultation not found' });
        if (consultation.doctorId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        // Normalize 'accepted' → 'approved' for backward compatibility
        let newStatus = req.body.status;
        if (newStatus === 'accepted') newStatus = 'approved';

        if (newStatus) consultation.status = newStatus;
        if (req.body.meetLink) consultation.meetLink = req.body.meetLink;
        if (req.body.rejectionNote) consultation.rejectionNote = req.body.rejectionNote;
        if (newStatus === 'completed') consultation.completedAt = new Date();

        const updated = await consultation.save();
        await updated.populate('userId', 'name email');
        res.json(updated);
    } catch (error) {
        console.error('Update consultation error:', error.message);
        res.status(500).json({ message: error.message });
    }
};

module.exports = { bookConsultation, getUserConsultations, getDoctorConsultations, getAllConsultations, updateConsultationStatus };
