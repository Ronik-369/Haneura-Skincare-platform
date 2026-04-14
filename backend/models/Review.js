const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
    consultationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Consultation', required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    title: String,
    comment: String,
    aspects: {
        professionalism: { type: Number, min: 1, max: 5 },
        communication: { type: Number, min: 1, max: 5 },
        punctuality: { type: Number, min: 1, max: 5 },
        helpfulness: { type: Number, min: 1, max: 5 }
    },
    verified: { type: Boolean, default: true },
    helpful: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now },
    updatedAt: Date
});

module.exports = mongoose.model('Review', reviewSchema);
