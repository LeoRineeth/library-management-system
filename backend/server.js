const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const authRoutes = require('./routes/authRoutes');
const bookRoutes = require('./routes/bookRoutes');
const borrowRoutes = require('./routes/borrowRoutes');
const db = require('./config/db'); // Ensure DB connects

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for all origins, or restrict to frontend port if needed
app.use(cors({
    origin: '*', // Allow all for dev
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.originalUrl}`);
    next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/borrow', borrowRoutes);

// Health check endpoint
app.get('/', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT 1');
        res.send(`Library Management System API is running... DB Status: OK`);
    } catch (error) {
        res.status(500).send(`Library Management System API is running... DB Status: FAILED (${error.message})`);
    }
});

// Global Error Handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Something went wrong!', error: err.message });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
