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
// The Netlify frontend URL is baked in as a default so login works even
// if the Render dashboard env var is missing or misconfigured.
// To add more origins (e.g. haneura.com), set CORS_ORIGINS in Render dashboard:
//   CORS_ORIGINS=https://polite-lily-de1e34.netlify.app,https://haneura.com,https://www.haneura.com
// ---------------------------------------------------------------------------

// Always-allowed origins — baked into code as safety net
const HARDCODED_ORIGINS = [
    'https://polite-lily-de1e34.netlify.app',
    'http://localhost:3000',
    'http://localhost:3001',
];

const buildAllowedOrigins = () => {
    const raw = process.env.CORS_ORIGINS;
    const fromEnv = raw ? raw.split(',').map((o) => o.trim()).filter(Boolean) : [];
    // Merge env-var origins with hardcoded defaults, deduplicated
    return [...new Set([...HARDCODED_ORIGINS, ...fromEnv])];
};

const corsOptions = {
    origin: (origin, callback) => {
        const allowed = buildAllowedOrigins();

        // No origin = server-to-server or same-origin → always allow
        if (!origin) return callback(null, true);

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
