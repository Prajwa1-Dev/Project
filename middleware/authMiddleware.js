module.exports = {
  isLoggedIn: (req, res, next) => {
    if (req.isAuthenticated()) {
      return next();
    }
    res.redirect('/login');
  },

  // --- ADD THIS NEW FUNCTION ---
  isAdmin: (req, res, next) => {
    // First, check if user is logged in
    if (!req.isAuthenticated()) {
      return res.redirect('/login');
    }
    // Then, check if their role is 'Admin'
    if (req.user.role === 'Admin') {
      return next(); // Proceed if they are an admin
    }
    // If not an admin, redirect them away (e.g., to their own dashboard)
    res.redirect('/user/dashboard'); 
  }
};