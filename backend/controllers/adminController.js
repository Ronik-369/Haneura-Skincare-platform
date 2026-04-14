const Doctor = require('../models/Doctor');
const Product = require('../models/Product');
const Journal = require('../models/Journal');
const User = require('../models/User');
const path = require('path');
const fs = require('fs');

const getAdminStats = async (req, res) => {
    try {
        const userCount = await User.countDocuments();
        const doctorCount = await Doctor.countDocuments();
        const productCount = await Product.countDocuments();
        const consultationCount = await require('../models/Consultation').countDocuments();
        res.json({ totalUsers: userCount, totalDoctors: doctorCount, totalProducts: productCount, totalConsultations: consultationCount });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const createDoctor = async (req, res) => {
    try {
        const { name, email, password, specialization, clinicAddress, experience, consultationFee, profileImage } = req.body;
        if (!name || !email || !password || !specialization || !clinicAddress || !experience) {
            return res.status(400).json({ message: 'All fields are required' });
        }
        const exists = await Doctor.findOne({ email });
        if (exists) return res.status(400).json({ message: 'Doctor with this email already exists' });
        const doctor = await Doctor.create({ name, email, password, specialization, clinicAddress, experience: Number(experience), consultationFee: consultationFee ? Number(consultationFee) : 500, profileImage: profileImage || '' });
        res.status(201).json({ _id: doctor._id, name: doctor.name, email: doctor.email, specialization: doctor.specialization });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const deleteDoctor = async (req, res) => {
    try {
        const doctor = await Doctor.findById(req.params.id);
        if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
        await doctor.deleteOne();
        res.json({ message: 'Doctor removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const uploadDoctorImage = async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
        const doctor = await Doctor.findById(req.params.id);
        if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
        // Delete old image if local
        if (doctor.profileImage && doctor.profileImage.startsWith('/uploads/')) {
            const oldPath = path.join(__dirname, '..', doctor.profileImage);
            if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
        }
        doctor.profileImage = `/uploads/doctors/${req.file.filename}`;
        await doctor.save();
        res.json({ success: true, imageUrl: doctor.profileImage });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getAdminStats, createDoctor, deleteDoctor, uploadDoctorImage };
