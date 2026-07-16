const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { queryOne, run } = require('../database');
const { generateId } = require('../utils/helpers');

router.get('/login', (req, res) => {
  res.render('login', { error: null });
});

router.get('/register', (req, res) => {
  res.render('register', { error: null });
});

router.post('/register', (req, res) => {
  const { name, email, password, confirmPassword } = req.body;
  if (!name || !email || !password) {
    return res.render('register', { error: 'Vyplň všetky polia' });
  }
  if (password.length < 6) {
    return res.render('register', { error: 'Heslo musí mať aspoň 6 znakov' });
  }
  if (password !== confirmPassword) {
    return res.render('register', { error: 'Heslá sa nezhodujú' });
  }

  const existing = queryOne('SELECT id FROM users WHERE email = ?', [email]);
  if (existing) {
    return res.render('register', { error: 'Email už je registrovaný' });
  }

  const hashedPassword = bcrypt.hashSync(password, 10);
  const id = generateId();

  run('INSERT INTO users (id, email, password, name) VALUES (?, ?, ?, ?)', [id, email, hashedPassword, name]);

  const token = jwt.sign({ id, email, name }, process.env.SESSION_SECRET, { expiresIn: '30d' });
  res.cookie('token', token, { httpOnly: true, maxAge: 30 * 24 * 60 * 60 * 1000 });
  res.redirect('/dashboard');
});

router.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.render('login', { error: 'Vyplň email a heslo' });
  }

  const user = queryOne('SELECT * FROM users WHERE email = ?', [email]);
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.render('login', { error: 'Nesprávny email alebo heslo' });
  }

  const token = jwt.sign(
    { id: user.id, email: user.email, name: user.name, role: user.role },
    process.env.SESSION_SECRET,
    { expiresIn: '30d' }
  );
  res.cookie('token', token, { httpOnly: true, maxAge: 30 * 24 * 60 * 60 * 1000 });
  res.redirect('/dashboard');
});

router.get('/logout', (req, res) => {
  res.clearCookie('token');
  res.redirect('/');
});

module.exports = router;
