const Doctor = require('../models/Doctor');

const getDoctors = async (req, res) => {
    try {
        const doctors = await Doctor.find({}).select('-password');
        res.json(doctors);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getDoctorById = async (req, res) => {
    try {
        const doctor = await Doctor.findById(req.params.id).select('-password');
        if (doctor) res.json(doctor);
        else res.status(404).json({ message: 'Doctor not found' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateDoctorProfile = async (req, res) => {
    try {
        const doctor = await Doctor.findById(req.user._id);
        if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
        const fields = ['name', 'specialization', 'clinicAddress', 'experience', 'profileImage', 'consultationFee'];
        fields.forEach(f => { if (req.body[f] !== undefined) doctor[f] = req.body[f]; });
        const updated = await doctor.save();
        res.json({ _id: updated._id, name: updated.name, email: updated.email, specialization: updated.specialization });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateAvailability = async (req, res) => {
    try {
        const { slots, timezone } = req.body;
        const doctor = await Doctor.findByIdAndUpdate(
            req.user._id,
            { 'availability.slots': slots, 'availability.timezone': timezone || 'Asia/Kolkata' },
            { new: true }
        ).select('-password');
        res.json({ success: true, availability: doctor.availability });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const markUnavailable = async (req, res) => {
    try {
        const { date, reason } = req.body;
        if (!date) return res.status(400).json({ message: 'Date is required' });
        const doctor = await Doctor.findById(req.user._id);
        if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
        // Remove existing entry for same date if any
        doctor.availability.unavailableDates = (doctor.availability.unavailableDates || []).filter(
            ud => new Date(ud.date).toDateString() !== new Date(date).toDateString()
        );
        doctor.availability.unavailableDates.push({ date: new Date(date), reason: reason || 'Unavailable' });
        await doctor.save();
        res.json({ success: true, unavailableDates: doctor.availability.unavailableDates });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getAvailableSlots = async (req, res) => {
    try {
        const { date } = req.query;
        const doctor = await Doctor.findById(req.params.id).select('-password');
        if (!doctor) return res.status(404).json({ message: 'Doctor not found' });

        if (!date) return res.json({ slots: [], unavailable: false });

        const dateObj = new Date(date);
        const dayOfWeek = dateObj.getDay();

        // Check if doctor is unavailable on this date
        const isUnavailable = (doctor.availability?.unavailableDates || []).some(
            ud => new Date(ud.date).toDateString() === dateObj.toDateString()
        );
        if (isUnavailable) {
            const entry = doctor.availability.unavailableDates.find(
                ud => new Date(ud.date).toDateString() === dateObj.toDateString()
            );
            return res.json({ slots: [], unavailable: true, reason: entry?.reason || 'Doctor is unavailable on this date' });
        }

        const daySlots = (doctor.availability?.slots || []).filter(s => s.dayOfWeek === dayOfWeek);
        if (daySlots.length === 0) return res.json({ slots: [], unavailable: false, noSchedule: true });

        const Consultation = require('../models/Consultation');
        const bookedConsultations = await Consultation.find({
            doctorId: doctor._id,
            date,
            status: { $in: ['pending', 'approved'] }
        });
        const bookedTimes = bookedConsultations.map(c => c.time);

        const slots = [];
        for (const slot of daySlots) {
            const [sh, sm] = slot.startTime.split(':').map(Number);
            const [eh, em] = slot.endTime.split(':').map(Number);
            let cur = sh * 60 + sm;
            const end = eh * 60 + em;
            while (cur < end) {
                const h = String(Math.floor(cur / 60)).padStart(2, '0');
                const m = String(cur % 60).padStart(2, '0');
                const timeStr = `${h}:${m}`;
                slots.push({ time: timeStr, available: !bookedTimes.includes(timeStr) });
                cur += slot.slotDuration || 30;
            }
        }
        res.json({ slots, unavailable: false });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getDoctors, getDoctorById, updateDoctorProfile, updateAvailability, markUnavailable, getAvailableSlots };
