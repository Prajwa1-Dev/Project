const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const logger = require('morgan');
const mongoose = require('mongoose');
require('dotenv').config();
const expressLayouts = require('express-ejs-layouts');
const session = require('express-session');
const passport = require('passport');

// Route Imports
const emergencyRouter = require('./routes/emergency');
const indexRouter = require('./routes/index');
const usersRouter = require('./routes/users');

const app = express();

// View engine & layouts
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
app.use(expressLayouts);
app.set('layout', 'layouts/main'); // Default layout

// --- Core Middleware ---
app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// --- Session & Authentication Middleware (Correct Order) ---
// 1. Define the session middleware first
const sessionMiddleware = session({
  secret: process.env.SESSION_SECRET || 'resqnet-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true
  }
});

// 2. Use the session middleware in the app
app.use(sessionMiddleware);

// 3. Configure Passport with our strategy
require('./config/passport')(passport);

// 4. Initialize Passport (MUST be after session and passport config)
app.use(passport.initialize());
app.use(passport.session());

// 5. Custom middleware to make user object available in all templates
app.use((req, res, next) => {
  res.locals.currentUser = req.user; // req.user is populated by Passport
  next();
});

// --- Routes ---
app.use('/', indexRouter);
app.use('/', usersRouter);
app.use('/emergency', emergencyRouter);

// --- MongoDB Connection ---
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected successfully"))
  .catch(err => console.error("❌ MongoDB connection error:", err));

// --- Error Handlers (must be at the end) ---
app.use((req, res, next) => {
  const createError = require('http-errors');
  next(createError(404));
});

app.use((err, req, res, next) => {
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};
  res.status(err.status || 500);
  res.render('error', { title: 'Error' });
});

// --- Export app and session middleware ---
module.exports = { app, sessionMiddleware };