require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const rateLimit = require('express-rate-limit');

const app = express();
app.set('trust proxy', 1);
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json({ limit: '2mb' }));

const aiLimiter = rateLimit({ windowMs: 60 * 1000, max: 10, message: { error: 'Too many requests.' } });
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20, message: { error: 'Too many auth attempts.' } });

app.use('/api/auth', authLimiter, require('./routes/auth'));
app.use('/api/resume', aiLimiter, require('./routes/resume'));
app.use('/api/cover-letter', aiLimiter, require('./routes/coverLetter'));
app.use('/api/linkedin', aiLimiter, require('./routes/linkedin'));
app.use('/api/history', require('./routes/history'));
app.get('/api/health', (req, res) => res.json({ status: 'ok', version: '2.0.0' }));

const PORT = process.env.PORT || 5000;
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/resume-analyzer')
  .then(() => {
    console.log('MongoDB connected');
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  })
  .catch(err => { console.error('MongoDB failed:', err.message); process.exit(1); });
