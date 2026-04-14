const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

const corsOptions = {
    origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        const allowed = process.env.CORS_ORIGINS?.split(',') || [];
        if (allowed.includes(origin)) return callback(null, true);
        return callback(null, true); // temporarily allow all to avoid blocking
    },
    credentials: true
};

// Middleware
app.use(cors(corsOptions));
app.use(express.json());
app.use('/uploads', require('express').static(require('path').join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/doctors', require('./routes/doctorRoutes'));
app.use('/api/consultations', require('./routes/consultationRoutes'));
app.use('/api/journals', require('./routes/journalRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/faqs', require('./routes/faqRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/skin-analysis', require('./routes/skinAnalysisRoutes'));
app.use('/api/payments', require('./routes/paymentRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));

app.get('/', (req, res) => {
    res.send('Haneura API is running...');
});

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
