import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import expressLayouts from 'express-ejs-layouts';
import morgan from 'morgan';
import methodOverride from 'method-override';

import { initDb } from './models/index.js';
import indexRoutes from './routes/index.routes.js';
import obituaryRoutes from './routes/obituary.routes.js';
import seoRoutes from './routes/seo.routes.js';
import { notFoundHandler, errorHandler } from './middleware/error.middleware.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// EJS Setup & Layout Configuration
app.use(expressLayouts);
app.set('layout', 'layouts/main');
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Logging in non-test mode
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Static Files & Middleware
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));

// Application Routes
app.use('/', indexRoutes);
app.use('/', obituaryRoutes);
app.use('/', seoRoutes);

// Error Handling Middleware
app.use(notFoundHandler);
app.use(errorHandler);

// Database Initialization & Server Startup
if (process.env.NODE_ENV !== 'test' && !process.env.JEST_WORKER_ID) {
  initDb().then(() => {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`==================================================`);
      console.log(` Obituary Management Platform Running`);
      console.log(` Environment : ${process.env.NODE_ENV || 'development'}`);
      console.log(` Listening on : http://0.0.0.0:${PORT}`);
      console.log(`==================================================`);
    });
  }).catch(err => {
    console.error('Failed to initialize database and start server:', err);
  });
}

export default app;
