const express = require('express');
const router = express.Router();
const { queryAll, queryOne, run } = require('../database');
const { requireAdmin } = require('./middleware');

router.use(requireAdmin);

router.get('/', (req, res) => {
  const users = queryAll('SELECT id, email, name, subscription_tier, invoices_used, invoices_limit, created_at FROM users ORDER BY created_at DESC');
  const stats = {
    totalUsers: queryOne('SELECT COUNT(*) as count FROM users').count,
    totalInvoices: queryOne('SELECT COUNT(*) as count FROM invoices').count,
    totalClients: queryOne('SELECT COUNT(*) as count FROM clients').count,
    paidUsers: queryOne("SELECT COUNT(*) as count FROM users WHERE subscription_tier != 'free'").count
  };
  res.render('admin', { users, stats, user: req.user });
});

router.get('/user/delete/:id', (req, res) => {
  run("DELETE FROM users WHERE id = ? AND role != 'admin'", [req.params.id]);
  res.redirect('/admin?success=User deleted');
});

module.exports = router;
