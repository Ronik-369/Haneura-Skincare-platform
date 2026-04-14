const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const doctorSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    specialization: { type: String, required: true },
    clinicAddress: { type: String, required: true },
    experience: { type: Number, required: true },
    profileImage: { type: String, default: null },
    profileImageUploadedAt: { type: Date },
    consultationFee: { type: Number, default: 500 },
    role: { type: String, default: 'Doctor' },
    
    // Availability System
    availability: {
        slots: [{
            dayOfWeek: { type: Number, enum: [0,1,2,3,4,5,6] },
            startTime: String,
            endTime: String,
            slotDuration: { type: Number, default: 30 }
        }],
        unavailableDates: [{
            date: Date,
            reason: String
        }],
        timezone: { type: String, default: 'UTC' }
    },
    
    // Ratings
    averageRating: { type: Number, default: 0 },
    totalReviews: { type: Number, default: 0 },
    ratingBreakdown: {
        5: { type: Number, default: 0 },
        4: { type: Number, default: 0 },
        3: { type: Number, default: 0 },
        2: { type: Number, default: 0 },
        1: { type: Number, default: 0 }
    },
    
    createdAt: { type: Date, default: Date.now }
});

doctorSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        next();
        return;
    }
    
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

doctorSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('Doctor', doctorSchema);
