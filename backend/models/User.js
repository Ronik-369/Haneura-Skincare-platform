const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    age: { type: Number },
    gender: { type: String, enum: ['Male', 'Female', 'Other'] },
    phone: { type: String },
    address: { type: String },
    city: { type: String },
    state: { type: String },
    pincode: { type: String },
    
    // Profile
    profileImage: { type: String },
    profileImageUploadedAt: { type: Date },
    bio: { type: String },
    
    // Skin Profile
    skinType: { type: String, default: 'Normal' },
    skinConcerns: [String],
    skinConfidence: { type: Number },
    skinProfileUpdatedAt: { type: Date },
    
    // Medical History
    medicalHistory: [String],
    allergies: [String],
    
    // Notification Preferences
    notificationPreferences: {
        emailNotifications: { type: Boolean, default: true },
        smsNotifications: { type: Boolean, default: false },
        inAppNotifications: { type: Boolean, default: true }
    },
    
    role: { type: String, enum: ['User', 'Doctor', 'Admin'], default: 'User' },
    createdAt: { type: Date, default: Date.now }
});

userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        next();
        return;
    }
    
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
