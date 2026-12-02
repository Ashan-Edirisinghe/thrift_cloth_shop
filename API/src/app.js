const express = require('express');
const cors = require('cors');
const path = require('path');
const adminRoutes = require('./routes/adminRoutes');
const { AppError, errorHandler } = require('./middleware/errorHandler');

const app = express();

// Core middleware
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

// Serve locally uploaded garment photos at http://localhost:5000/uploads/<filename>
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Health check route to verify setup
app.get('/api/v1/health', (req, res) => {
  res.json({ success: true, message: 'Thrift Store API is running' });
});

// REST API routes
app.use('/api/v1/admin', adminRoutes);

// Unknown URLs get the same JSON error format
app.use((req, res, next) => {
  next(new AppError('Route not found', 404, 'ROUTE_NOT_FOUND'));
});

// Global error handler (must stay last)
app.use(errorHandler);

module.exports = app;