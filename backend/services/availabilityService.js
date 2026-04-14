const Consultation = require('../models/Consultation');

/**
 * Generate available slots for a doctor on a specific date
 * @param {Object} doctor - Doctor document
 * @param {Date} date - Date to generate slots for
 * @returns {Array} Array of available time slots
 */
const generateAvailableSlots = async (doctor, date) => {
    try {
        const dayOfWeek = new Date(date).getDay();
        const dateString = date.toISOString().split('T')[0];
        
        // Get doctor's slots for this day of week
        const slots = doctor.availability?.slots?.filter(s => s.dayOfWeek === dayOfWeek) || [];
        
        if (slots.length === 0) return [];

        // Check if doctor is unavailable on this date
        const isUnavailable = doctor.availability?.unavailableDates?.some(ud => {
            const unavailableDate = new Date(ud.date).toISOString().split('T')[0];
            return unavailableDate === dateString;
        });

        if (isUnavailable) return [];

        const availableSlots = [];
        
        for (const slot of slots) {
            const [startHour, startMin] = slot.startTime.split(':').map(Number);
            const [endHour, endMin] = slot.endTime.split(':').map(Number);
            
            let current = new Date(date);
            current.setHours(startHour, startMin, 0, 0);
            
            const end = new Date(date);
            end.setHours(endHour, endMin, 0, 0);

            while (current < end) {
                const timeString = current.toLocaleTimeString('en-US', { 
                    hour: '2-digit', 
                    minute: '2-digit',
                    hour12: false 
                });

                // Check if this slot is already booked
                const isBooked = await Consultation.findOne({
                    doctorId: doctor._id,
                    date: dateString,
                    time: timeString,
                    status: { $in: ['pending', 'approved', 'completed'] }
                });

                availableSlots.push({
                    time: timeString,
                    available: !isBooked,
                    booked: !!isBooked
                });

                current.setMinutes(current.getMinutes() + (slot.slotDuration || 30));
            }
        }

        return availableSlots;
    } catch (error) {
        console.error('Error generating available slots:', error);
        return [];
    }
};

/**
 * Get available slots for next N days
 * @param {Object} doctor - Doctor document
 * @param {Number} days - Number of days to generate slots for
 * @returns {Object} Object with dates as keys and slots as values
 */
const getAvailableSlotsForDays = async (doctor, days = 30) => {
    try {
        const result = {};
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        for (let i = 0; i < days; i++) {
            const date = new Date(today);
            date.setDate(date.getDate() + i);
            const dateString = date.toISOString().split('T')[0];
            
            const slots = await generateAvailableSlots(doctor, date);
            if (slots.length > 0) {
                result[dateString] = slots;
            }
        }

        return result;
    } catch (error) {
        console.error('Error getting available slots for days:', error);
        return {};
    }
};

/**
 * Check if a specific time slot is available
 * @param {String} doctorId - Doctor ID
 * @param {String} date - Date in YYYY-MM-DD format
 * @param {String} time - Time in HH:MM format
 * @returns {Boolean} True if slot is available
 */
const isSlotAvailable = async (doctorId, date, time) => {
    try {
        const consultation = await Consultation.findOne({
            doctorId,
            date,
            time,
            status: { $in: ['pending', 'approved', 'completed'] }
        });

        return !consultation;
    } catch (error) {
        console.error('Error checking slot availability:', error);
        return false;
    }
};

module.exports = {
    generateAvailableSlots,
    getAvailableSlotsForDays,
    isSlotAvailable
};
