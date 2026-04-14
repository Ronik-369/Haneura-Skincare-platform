const mongoose = require('mongoose');

const prescriptionSchema = new mongoose.Schema({
    consultationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Consultation', required: true },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    medicines: [{
        name: String,
        dosage: String,
        frequency: String,
        duration: String,
        instructions: String,
        sideEffects: String
    }],
    notes: String,
    followUpDate: Date,
    issuedAt: { type: Date, default: Date.now },
    expiresAt: Date,
    status: { type: String, enum: ['active', 'expired', 'completed'], default: 'active' },
    downloadedAt: Date,
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Prescription', prescriptionSchema);
