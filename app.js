const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const logger = require('morgan');
const mongoose = require('mongoose');
require('dotenv').config();
const expressLayouts = require('express-ejs-layouts');
const session = require('express-session');
const passport = require('passport');
const createError = require('http-errors');

// --- Route Imports ---
const indexRouter = require('./routes/index');
const usersRouter = require('./routes/users');
const emergencyRouter = require('./routes/emergency');
const hospitalRouter = require('./routes/hospital');
const ambulanceRouter = require('./routes/ambulance');
// const adminRouter = require('./routes/admin');

const app = express();

// 🧩 View Engine Setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
app.use(expressLayouts);
app.set('layout', 'layouts/main');

// 🧩 Middleware
app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// 🧩 Session Setup
const sessionMiddleware = session({
  secret: process.env.SESSION_SECRET || 'resqnet-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true }
});
app.use(sessionMiddleware);

// 🧩 Passport Auth Setup
require('./config/passport')(passport);
app.use(passport.initialize());
app.use(passport.session());

// 🧩 Make currentUser available in all views
app.use((req, res, next) => {
  res.locals.currentUser = req.user;
  next();
});

// 🧭 ROUTES — ORDER MATTERS
app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/emergency', emergencyRouter);
app.use('/hospital', hospitalRouter);
app.use('/ambulance', ambulanceRouter);
// app.use('/admin', adminRouter);

// 🧩 MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected successfully"))
  .catch(err => console.error("❌ MongoDB connection error:", err));

// 🧩 404 Handler
app.use((req, res, next) => {
  next(createError(404));
});

// 🧩 Error Handler
app.use((err, req, res, next) => {
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};
  res.status(err.status || 500);
  res.render('error', { title: 'Error' });
});

module.exports = { app, sessionMiddleware };
