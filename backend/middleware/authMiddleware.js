const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Doctor = require('../models/Doctor');

const protect = async (req, res, next) => {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            let user = await User.findById(decoded.id).select('-password');
            if (!user) {
                user = await Doctor.findById(decoded.id).select('-password');
            }
            req.user = user;

            if (!req.user) {
                return res.status(401).json({ message: 'Not authorized, user not found' });
            }

            next();
        } catch (error) {
            console.error(error);
            return res.status(401).json({ message: 'Not authorized, token failed' });
        }
    }
    if (!token) {
        return res.status(401).json({ message: 'Not authorized, no token' });
    }
};

// Optional protect - attaches user if token present, but doesn't reject if missing
const optionalProtect = async (req, res, next) => {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            let user = await User.findById(decoded.id).select('-password');
            if (!user) {
                user = await Doctor.findById(decoded.id).select('-password');
            }
            req.user = user;
        } catch (error) {
            // Token invalid, but we don't reject - just continue without user
            console.error('Optional auth failed:', error.message);
        }
    }
    // Always proceed, with or without user
    next();
};

module.exports = { protect, optionalProtect };
