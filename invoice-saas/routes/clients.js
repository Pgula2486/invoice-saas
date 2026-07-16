const express = require('express');
const router = express.Router();
const { queryAll, queryOne, run } = require('../database');
const { generateId } = require('../utils/helpers');
const { requireAuth } = require('./middleware');

router.use(requireAuth);

router.get('/', (req, res) => {
  const clients = queryAll('SELECT * FROM clients WHERE user_id = ? ORDER BY created_at DESC', [req.user.id]);
  res.render('clients', { clients, user: req.user });
});

router.post('/create', (req, res) => {
  const { name, email, company, address, city, zip, country, vat_id, phone } = req.body;
  if (!name) {
    return res.redirect('/clients?error=Meno klienta je povinné');
  }
  const id = generateId();
  run(`INSERT INTO clients (id, user_id, name, email, company, address, city, zip, country, vat_id, phone)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, req.user.id, name, email || '', company || '', address || '', city || '', zip || '', country || '', vat_id || '', phone || '']);
  res.redirect('/clients?success=Klient pridaný');
});

router.post('/update/:id', (req, res) => {
  const { name, email, company, address, city, zip, country, vat_id, phone } = req.body;
  const client = queryOne('SELECT * FROM clients WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
  if (!client) return res.redirect('/clients?error=Klient neexistuje');

  run(`UPDATE clients SET name=?, email=?, company=?, address=?, city=?, zip=?, country=?, vat_id=?, phone=? WHERE id=? AND user_id=?`,
    [name, email || '', company || '', address || '', city || '', zip || '', country || '', vat_id || '', phone || '', req.params.id, req.user.id]);
  res.redirect('/clients?success=Klient upravený');
});

router.get('/delete/:id', (req, res) => {
  run('DELETE FROM clients WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
  res.redirect('/clients?success=Klient vymazaný');
});

router.get('/api/list', (req, res) => {
  const clients = queryAll('SELECT id, name, company, email FROM clients WHERE user_id = ? ORDER BY name', [req.user.id]);
  res.json(clients);
});

module.exports = router;
