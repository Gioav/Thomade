const express = require('express');
const cors = require('cors');
const config = require('./config');
const { setupDatabase } = require('./utils/db');
const logger = require('./utils/logger');

// Routes
const productRoutes = require('./routes/products');
const sellerRoutes = require('./routes/sellers');
const sessionsRoutes = require('./routes/sessions');
const webhookHandler = require('./routes/webhook');

const app = express();

// Database setup FIRST
const pool = setupDatabase();
app.use((req, res, next) => {
  req.db = pool;
  next();
});

// The webhook handler needs the raw body for signature verification.
// We must define it AFTER the database middleware so it has access to req.db
app.post('/api/webhook', express.raw({ type: 'application/json' }), webhookHandler);

app.use(cors());
app.use(express.json());

app.use('/api/products', productRoutes);
app.use('/api/sellers', sellerRoutes);
app.use('/api/sessions', sessionsRoutes);

const PORT = config.port || 5000;
app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
});
