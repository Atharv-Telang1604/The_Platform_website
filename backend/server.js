const dotenv = require('dotenv');
dotenv.config();

const express = require('express');
const cors = require('cors');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const authRoutes = require('./routes/authRoutes');
const spaceRoutes = require('./routes/spaceRoutes');
const slotRoutes = require('./routes/slotRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const userRoutes = require('./routes/userRoutes');
const invoiceRoutes = require('./routes/invoiceRoutes');
const leadRoutes = require('./routes/leadRoutes');

const app = express();

// Allow all origins in development mode
app.use(cors({ origin: true, credentials: true }));

app.use('/api/payments/webhook', express.raw({ type: 'application/json' }));

app.use(express.json());

// Log every incoming request URL & method for debugging
app.use((req, res, next) => {
    if (req.url.startsWith('/api')) {
        console.log(`🌐 [${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
    }
    next();
});

app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'healthy',
        message: 'The Platform Studio API Engine active',
        database: 'Supabase PostgreSQL',
        timestamp: new Date(),
    });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/spaces', spaceRoutes);
app.use('/api/slots', slotRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/leads', leadRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`📡 Studio API server executing on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode.`);
});
