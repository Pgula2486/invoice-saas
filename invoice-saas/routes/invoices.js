const express = require('express');
const router = express.Router();
const { queryAll, queryOne, run } = require('../database');
const { generateId, generateInvoiceNumber, calculateTotals, formatDate } = require('../utils/helpers');
const { generateInvoicePDF } = require('../utils/pdf');
const { requireAuth } = require('./middleware');

router.use(requireAuth);

router.get('/', (req, res) => {
  const invoices = queryAll(`
    SELECT i.*, c.name as client_name
    FROM invoices i
    JOIN clients c ON i.client_id = c.id
    WHERE i.user_id = ?
    ORDER BY i.created_at DESC
  `, [req.user.id]);
  res.render('invoices', { invoices, user: req.user, formatDate });
});

router.get('/new', (req, res) => {
  const clients = queryAll('SELECT id, name, company FROM clients WHERE user_id = ? ORDER BY name', [req.user.id]);
  const now = new Date();
  const issueDate = now.toISOString().split('T')[0];
  const dueDate = new Date(now.setDate(now.getDate() + 30)).toISOString().split('T')[0];
  res.render('invoice-new', { clients, issueDate, dueDate, user: req.user, error: null, form: null });
});

router.post('/create', (req, res) => {
  const { client_id, issue_date, due_date, items: itemsStr, tax_rate, discount, notes, currency } = req.body;

  if (!client_id || !issue_date || !due_date || !itemsStr) {
    const clients = queryAll('SELECT id, name, company FROM clients WHERE user_id = ? ORDER BY name', [req.user.id]);
    return res.render('invoice-new', { clients, issueDate: issue_date, dueDate: due_date, user: req.user, error: 'Vyplň všetky povinné polia', form: req.body });
  }

  let items;
  try {
    items = JSON.parse(itemsStr);
  } catch {
    items = [];
  }
  if (!items.length) {
    const clients = queryAll('SELECT id, name, company FROM clients WHERE user_id = ? ORDER BY name', [req.user.id]);
    return res.render('invoice-new', { clients, issueDate: issue_date, dueDate: due_date, user: req.user, error: 'Pridaj aspoň jednu položku', form: req.body });
  }

  const user = req.user;
  if (user.invoices_used >= user.invoices_limit && user.subscription_tier === 'free') {
    const clients = queryAll('SELECT id, name, company FROM clients WHERE user_id = ? ORDER BY name', [req.user.id]);
    return res.render('invoice-new', { clients, issueDate: issue_date, dueDate: due_date, user: req.user, error: 'Prekročil si limit faktúr. Pre viac si aktivuj predplatné.', form: req.body });
  }

  const rate = parseFloat(tax_rate) || 0;
  const disc = parseFloat(discount) || 0;
  const totals = calculateTotals(items, rate, disc);

  const id = generateId();
  const invoiceNumber = generateInvoiceNumber();

  run(`INSERT INTO invoices (id, user_id, client_id, invoice_number, status, issue_date, due_date, items, subtotal, tax_rate, tax_amount, discount, total, currency, notes)
    VALUES (?, ?, ?, ?, 'draft', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, req.user.id, client_id, invoiceNumber, issue_date, due_date, JSON.stringify(items), totals.subtotal, rate, totals.taxAmount, disc, totals.total, currency || 'EUR', notes || '']);

  run('UPDATE users SET invoices_used = invoices_used + 1 WHERE id = ?', [req.user.id]);

  res.redirect('/invoices?success=Faktúra vytvorená');
});

router.get('/view/:id', (req, res) => {
  const invoice = queryOne('SELECT * FROM invoices WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
  if (!invoice) return res.redirect('/invoices?error=Faktúra neexistuje');

  const client = queryOne('SELECT * FROM clients WHERE id = ?', [invoice.client_id]);
  const items = JSON.parse(invoice.items);

  res.render('invoice-view', { invoice, client, items, user: req.user, formatDate });
});

router.get('/pdf/:id', async (req, res) => {
  const invoice = queryOne('SELECT * FROM invoices WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
  if (!invoice) return res.redirect('/invoices?error=Faktúra neexistuje');

  const client = queryOne('SELECT * FROM clients WHERE id = ?', [invoice.client_id]);
  const items = JSON.parse(invoice.items);

  invoice.items = JSON.stringify(items);

  try {
    const pdfBuffer = await generateInvoicePDF(invoice, client, req.user);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="faktura-${invoice.invoice_number}.pdf"`);
    res.send(pdfBuffer);
  } catch (err) {
    res.redirect('/invoices?error=Chyba pri generovaní PDF');
  }
});

router.get('/status/:id/:status', (req, res) => {
  const validStatuses = ['draft', 'sent', 'paid', 'overdue', 'cancelled'];
  if (!validStatuses.includes(req.params.status)) {
    return res.redirect('/invoices?error=Neplatný status');
  }
  run('UPDATE invoices SET status = ? WHERE id = ? AND user_id = ?',
    [req.params.status, req.params.id, req.user.id]);
  res.redirect('/invoices');
});

router.get('/delete/:id', (req, res) => {
  run('DELETE FROM invoices WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
  run('UPDATE users SET invoices_used = MAX(0, invoices_used - 1) WHERE id = ?', [req.user.id]);
  res.redirect('/invoices?success=Faktúra vymazaná');
});

module.exports = router;
