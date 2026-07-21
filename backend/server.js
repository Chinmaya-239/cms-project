require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');

const connectDB = require('./src/config/db');
const { notFound, errorHandler } = require('./src/middleware/errorHandler');

const authRoutes = require('./src/routes/authRoutes');
const categoryRoutes = require('./src/routes/categoryRoutes');
const articleRoutes = require('./src/routes/articleRoutes');
const adminArticleRoutes = require('./src/routes/adminArticleRoutes');
const pageRoutes = require('./src/routes/pageRoutes');
const adminPageRoutes = require('./src/routes/adminPageRoutes');

const app = express();

const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:3000').split(',');

app.use(helmet());
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(cookieParser());
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

// Public API - consumed by the public-facing website
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes); // GET is public, mutations protected inline
app.use('/api/articles', articleRoutes);
app.use('/api/pages', pageRoutes);

// Admin-only API - consumed by the CMS admin panel
app.use('/api/admin/articles', adminArticleRoutes);
app.use('/api/admin/pages', adminPageRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await connectDB();
    app.listen(PORT, () => console.log(`[server] listening on port ${PORT}`));
  } catch (err) {
    console.error('[server] failed to start:', err);
    process.exit(1);
  }
}

start();

module.exports = app;
