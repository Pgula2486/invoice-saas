require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const path = require('path');
const { loadDb, queryOne } = require('./database');

async function start() {
  await loadDb();

  const app = express();
  const PORT = process.env.PORT || 3000;

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());
  app.use(express.static(path.join(__dirname, 'public')));

  app.set('view engine', 'ejs');
  app.set('views', path.join(__dirname, 'views'));

  app.use((req, res, next) => {
    const settings = queryOne('SELECT * FROM settings WHERE id = 1');
    res.locals.settings = settings || { site_name: 'Invoice SaaS', currency: 'EUR' };
    next();
  });

  app.get('/', (req, res) => {
    const token = req.cookies?.token;
    if (token) {
      try {
        const jwt = require('jsonwebtoken');
        jwt.verify(token, process.env.SESSION_SECRET);
        return res.redirect('/dashboard');
      } catch (_) {}
    }
    res.render('index');
  });

  app.use('/', require('./routes/auth'));
  app.use('/invoices', require('./routes/invoices'));
  app.use('/clients', require('./routes/clients'));
  app.use('/admin', require('./routes/admin'));
  app.use('/subscription', require('./routes/subscription'));

  app.get('/dashboard', require('./routes/middleware').requireAuth, (req, res) => {
    const { queryOne, queryAll } = require('./database');
    const { formatDate } = require('./utils/helpers');
    const stats = {
      totalInvoices: queryOne('SELECT COUNT(*) as count FROM invoices WHERE user_id = ?', [req.user.id]).count,
      paidInvoices: queryOne("SELECT COUNT(*) as count FROM invoices WHERE user_id = ? AND status = 'paid'", [req.user.id]).count,
      totalClients: queryOne('SELECT COUNT(*) as count FROM clients WHERE user_id = ?', [req.user.id]).count,
      recentInvoices: queryAll(`
        SELECT i.*, c.name as client_name FROM invoices i
        JOIN clients c ON i.client_id = c.id
        WHERE i.user_id = ? ORDER BY i.created_at DESC LIMIT 5
      `, [req.user.id])
    };
    res.render('dashboard', { stats, user: req.user, formatDate });
  });

  app.use((req, res) => {
    res.status(404).send('Stránka neexistuje');
  });

  app.listen(PORT, () => {
    console.log(`Invoice SaaS beží na http://localhost:${PORT}`);
  });
}

start().catch(err => {
  console.error('Chyba pri štarte:', err);
  process.exit(1);
});
