const nodemailer = require('nodemailer');

// Create transporter
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
    }
});

/**
 * Send consultation booked notification
 */
const sendConsultationBookedNotification = async (user, consultation, doctor) => {
    try {
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: user.email,
            subject: 'Consultation Booked Successfully - Haneura',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #C6A76A;">Consultation Booked Successfully</h2>
                    <p>Dear ${user.name},</p>
                    <p>Your consultation with <strong>Dr. ${doctor.name}</strong> has been booked.</p>
                    
                    <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
                        <p><strong>Consultation Details:</strong></p>
                        <p><strong>Doctor:</strong> Dr. ${doctor.name}</p>
                        <p><strong>Specialization:</strong> ${doctor.specialization}</p>
                        <p><strong>Date:</strong> ${consultation.date}</p>
                        <p><strong>Time:</strong> ${consultation.time}</p>
                        <p><strong>Type:</strong> ${consultation.consultationType === 'online' ? 'Online (Video Call)' : 'Clinic Visit'}</p>
                        <p><strong>Fee:</strong> ₹${doctor.consultationFee}</p>
                    </div>
                    
                    <p>Your consultation is currently pending approval from the doctor. You will receive a notification once it's approved.</p>
                    
                    <p>If you have any questions, please contact us at support@haneura.com</p>
                    
                    <p>Best regards,<br/>Haneura Team</p>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);
        console.log('Consultation booked notification sent to:', user.email);
    } catch (error) {
        console.error('Error sending consultation booked notification:', error);
    }
};

/**
 * Send consultation approved notification
 */
const sendConsultationApprovedNotification = async (user, consultation, doctor) => {
    try {
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: user.email,
            subject: 'Your Consultation Has Been Approved - Haneura',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #10b981;">Consultation Approved!</h2>
                    <p>Dear ${user.name},</p>
                    <p>Great news! Your consultation with <strong>Dr. ${doctor.name}</strong> has been approved.</p>
                    
                    <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
                        <p><strong>Consultation Details:</strong></p>
                        <p><strong>Doctor:</strong> Dr. ${doctor.name}</p>
                        <p><strong>Date:</strong> ${consultation.date}</p>
                        <p><strong>Time:</strong> ${consultation.time}</p>
                        ${consultation.meetLink ? `<p><strong>Meeting Link:</strong> <a href="${consultation.meetLink}">${consultation.meetLink}</a></p>` : ''}
                    </div>
                    
                    <p>Please make sure to join the consultation on time.</p>
                    
                    <p>Best regards,<br/>Haneura Team</p>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);
        console.log('Consultation approved notification sent to:', user.email);
    } catch (error) {
        console.error('Error sending consultation approved notification:', error);
    }
};

/**
 * Send consultation rejected notification
 */
const sendConsultationRejectedNotification = async (user, consultation, doctor, reason) => {
    try {
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: user.email,
            subject: 'Consultation Request Update - Haneura',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #ef4444;">Consultation Request Update</h2>
                    <p>Dear ${user.name},</p>
                    <p>Unfortunately, your consultation request with <strong>Dr. ${doctor.name}</strong> has been rejected.</p>
                    
                    ${reason ? `<p><strong>Reason:</strong> ${reason}</p>` : ''}
                    
                    <p>You can try booking another consultation with a different time slot or another doctor.</p>
                    
                    <p>Best regards,<br/>Haneura Team</p>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);
        console.log('Consultation rejected notification sent to:', user.email);
    } catch (error) {
        console.error('Error sending consultation rejected notification:', error);
    }
};

/**
 * Send prescription notification
 */
const sendPrescriptionNotification = async (user, prescription, doctor) => {
    try {
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: user.email,
            subject: 'Your Prescription from Dr. ' + doctor.name + ' - Haneura',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #C6A76A;">Your Prescription</h2>
                    <p>Dear ${user.name},</p>
                    <p>Dr. ${doctor.name} has sent you a prescription following your consultation.</p>
                    
                    <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
                        <p><strong>Medicines:</strong></p>
                        ${prescription.medicines.map(med => `
                            <div style="margin: 10px 0; padding: 10px; border-left: 3px solid #C6A76A;">
                                <p><strong>${med.name}</strong></p>
                                <p>Dosage: ${med.dosage}</p>
                                <p>Frequency: ${med.frequency}</p>
                                <p>Duration: ${med.duration}</p>
                                ${med.instructions ? `<p>Instructions: ${med.instructions}</p>` : ''}
                            </div>
                        `).join('')}
                    </div>
                    
                    ${prescription.notes ? `<p><strong>Additional Notes:</strong> ${prescription.notes}</p>` : ''}
                    
                    ${prescription.followUpDate ? `<p><strong>Follow-up Date:</strong> ${new Date(prescription.followUpDate).toLocaleDateString()}</p>` : ''}
                    
                    <p>You can download the full prescription from your dashboard.</p>
                    
                    <p>Best regards,<br/>Haneura Team</p>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);
        console.log('Prescription notification sent to:', user.email);
    } catch (error) {
        console.error('Error sending prescription notification:', error);
    }
};

/**
 * Send payment receipt
 */
const sendPaymentReceipt = async (user, consultation, doctor, transactionId) => {
    try {
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: user.email,
            subject: 'Payment Receipt - Haneura Consultation',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #10b981;">Payment Successful</h2>
                    <p>Dear ${user.name},</p>
                    <p>Thank you for your payment. Your consultation has been confirmed.</p>
                    
                    <div style="background-color: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
                        <p><strong>Receipt Details:</strong></p>
                        <p><strong>Transaction ID:</strong> ${transactionId}</p>
                        <p><strong>Amount:</strong> ₹${doctor.consultationFee}</p>
                        <p><strong>Doctor:</strong> Dr. ${doctor.name}</p>
                        <p><strong>Date:</strong> ${consultation.date}</p>
                        <p><strong>Time:</strong> ${consultation.time}</p>
                    </div>
                    
                    <p>Best regards,<br/>Haneura Team</p>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);
        console.log('Payment receipt sent to:', user.email);
    } catch (error) {
        console.error('Error sending payment receipt:', error);
    }
};

module.exports = {
    sendConsultationBookedNotification,
    sendConsultationApprovedNotification,
    sendConsultationRejectedNotification,
    sendPrescriptionNotification,
    sendPaymentReceipt
};
