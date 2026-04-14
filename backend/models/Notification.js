const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor' },
    type: { 
        type: String, 
        enum: ['consultation_booked', 'consultation_approved', 'consultation_rejected', 
               'consultation_completed', 'prescription_sent', 'payment_received', 'consultation_cancelled'],
        required: true
    },
    title: String,
    message: String,
    relatedId: mongoose.Schema.Types.ObjectId,
    channel: { type: String, enum: ['email', 'sms', 'in-app'], default: 'email' },
    sent: { type: Boolean, default: false },
    sentAt: Date,
    read: { type: Boolean, default: false },
    readAt: Date,
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Notification', notificationSchema);
