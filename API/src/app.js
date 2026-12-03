const express = require('express');
const cors = require('cors');
const path = require('path');
const authRoutes = require('./routes/authRoutes');
const { errorHandler } = require('./middleware/errorHandler');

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

// Global error handler
app.use((err, req, res, next) => {
  const status = err.statusCode || 500;
  res.status(status).json({
    success: false,
    error: { message: err.message || 'Server error' }
  });
});

app.use('/api/v1', authRoutes);

module.exports = app;