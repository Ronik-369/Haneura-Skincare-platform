const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');

// Auto-deploy verification test
// Last deployed: keep-alive push

// Load env vars before anything else
dotenv.config();

const app = express();

// ---------------------------------------------------------------------------
// CORS
// CORS_ORIGINS env var holds a comma-separated list of allowed origins.
// In production (Render dashboard) set this to all trusted frontend domains.
// Example:
//   CORS_ORIGINS=https://polite-lily-de1e34.netlify.app,https://haneura-api.onrender.com,https://haneura.com,https://www.haneura.com
//
// If CORS_ORIGINS is not set at all (e.g. during local dev without .env),
// the server allows all origins so development is not blocked.
// ---------------------------------------------------------------------------
const buildAllowedOrigins = () => {
    const raw = process.env.CORS_ORIGINS;
    if (!raw || raw.trim() === '') return [];          // empty → allow all (dev fallback)
    return raw.split(',').map((o) => o.trim()).filter(Boolean);
};

const corsOptions = {
    origin: (origin, callback) => {
        const allowed = buildAllowedOrigins();

        // No origin = server-to-server or same-origin request → always allow
        if (!origin) return callback(null, true);

        // No list configured → allow all (local dev without CORS_ORIGINS set)
        if (allowed.length === 0) return callback(null, true);

        // Strict whitelist check in production
        if (allowed.includes(origin)) return callback(null, true);

        console.warn(`[CORS] Blocked origin: ${origin}`);
        return callback(new Error(`CORS policy: origin ${origin} is not allowed`), false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
};

// Apply CORS before every other middleware and route.
// The cors middleware automatically handles OPTIONS preflight requests —
// no separate app.options() route is needed (and Express 5 rejects the
// bare '*' wildcard that the cors docs show for Express 4).
app.use(cors(corsOptions));

// ---------------------------------------------------------------------------
// Middleware
// ---------------------------------------------------------------------------
app.use(express.json());
app.use('/uploads', require('express').static(require('path').join(__dirname, 'uploads')));

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------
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

// ---------------------------------------------------------------------------
// Global error handler
// Catches errors thrown by middleware (including CORS rejections) and
// returns a clean JSON response instead of an HTML stack trace.
// Must be defined after all routes.
// ---------------------------------------------------------------------------
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
    const status = err.status || err.statusCode || 500;

    // CORS errors arrive with no status — detect them by message
    if (err.message && err.message.startsWith('CORS policy:')) {
        return res.status(403).json({ message: err.message });
    }

    console.error(`[Error] ${req.method} ${req.path} →`, err.message);
    res.status(status).json({ message: err.message || 'Internal server error' });
});

// ---------------------------------------------------------------------------
// Start server
// Bind to 0.0.0.0 so Render's port scanner detects the open port.
// Start listening BEFORE connecting to MongoDB so the port is immediately
// available; DB-dependent routes handle their own connection-state errors.
// ---------------------------------------------------------------------------
const PORT = process.env.PORT || 5001;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Server] Running on port ${PORT} | NODE_ENV=${process.env.NODE_ENV || 'development'}`);
});

connectDB();
