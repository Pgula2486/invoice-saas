const express = require('express');
const router = express.Router();
const { run } = require('../database');
const { requireAuth } = require('./middleware');

router.use(requireAuth);

router.get('/', (req, res) => {
  res.render('subscription', { user: req.user });
});

router.get('/cancel', (req, res) => {
  run("UPDATE users SET subscription_tier = ?, subscription_id = ? WHERE id = ?",
    ['free', '', req.user.id]);
  res.redirect('/subscription?success=Predplatné zrušené');
});

module.exports = router;
