const mongoose = require('mongoose');

// Retry connection up to MAX_RETRIES times with exponential backoff.
// This handles transient DNS failures on Render cold starts where Atlas
// SRV records may not resolve on the very first attempt.
const MAX_RETRIES = 5;
const RETRY_DELAY_MS = 3000; // base delay, doubles each attempt

const connectDB = async (attempt = 1) => {
    const uri = process.env.MONGODB_URI;

    if (!uri) {
        console.error('[DB] MONGODB_URI environment variable is not set.');
        process.exit(1);
    }

    try {
        await mongoose.connect(uri, {
            serverSelectionTimeoutMS: 10000, // give DNS/Atlas 10s per attempt
            connectTimeoutMS: 10000,
            socketTimeoutMS: 45000,
        });
        console.log(`[DB] MongoDB Connected: ${mongoose.connection.host}`);
    } catch (error) {
        console.error(`[DB] Connection attempt ${attempt}/${MAX_RETRIES} failed: ${error.message}`);

        if (attempt < MAX_RETRIES) {
            const delay = RETRY_DELAY_MS * attempt; // 3s, 6s, 9s, 12s...
            console.log(`[DB] Retrying in ${delay / 1000}s...`);
            await new Promise((resolve) => setTimeout(resolve, delay));
            return connectDB(attempt + 1);
        }

        console.error('[DB] All connection attempts failed. Exiting.');
        process.exit(1);
    }
};

module.exports = connectDB;
