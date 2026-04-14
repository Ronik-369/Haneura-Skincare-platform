const mongoose = require('mongoose');

const consultationSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    consultationType: { type: String, enum: ['online', 'clinic'], required: true },
    date: { type: String, required: true },
    time: { type: String, required: true },
    status: { type: String, enum: ['pending', 'approved', 'accepted', 'rejected', 'completed', 'cancelled'], default: 'pending' },
    meetLink: { type: String },
    rejectionNote: { type: String },
    patientNote: { type: String },
    completedAt: { type: Date },
    paymentStatus: { type: String, enum: ['pending', 'paid', 'refunded'], default: 'pending' },
    payment: {
        provider: String,
        transactionId: String,
        amount: Number,
        paidAt: Date
    },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Consultation', consultationSchema);
