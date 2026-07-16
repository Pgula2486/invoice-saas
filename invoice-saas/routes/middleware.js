const jwt = require('jsonwebtoken');
const { queryOne } = require('../database');

function requireAuth(req, res, next) {
  const token = req.cookies?.token;
  if (!token) {
    return res.redirect('/login');
  }
  try {
    const decoded = jwt.verify(token, process.env.SESSION_SECRET);
    const user = queryOne('SELECT * FROM users WHERE id = ?', [decoded.id]);
    if (!user) {
      res.clearCookie('token');
      return res.redirect('/login');
    }
    req.user = user;
    next();
  } catch (err) {
    res.clearCookie('token');
    return res.redirect('/login');
  }
}

function requireAdmin(req, res, next) {
  requireAuth(req, res, () => {
    if (req.user.role !== 'admin') {
      return res.redirect('/dashboard');
    }
    next();
  });
}

module.exports = { requireAuth, requireAdmin };
