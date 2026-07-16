const { v4: uuidv4 } = require('uuid');

function generateId() {
  return uuidv4().split('-')[0].toUpperCase();
}

function generateInvoiceNumber() {
  const year = new Date().getFullYear();
  const random = Math.floor(1000 + Math.random() * 9000);
  return `INV-${year}-${random}`;
}

function formatCurrency(amount, currency = 'EUR') {
  return new Intl.NumberFormat('sk-SK', {
    style: 'currency',
    currency: currency
  }).format(amount);
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('sk-SK');
}

function calculateTotals(items, taxRate, discount) {
  const subtotal = items.reduce((sum, item) => sum + (item.quantity * item.price), 0);
  const discountAmount = subtotal * (discount / 100);
  const taxableAmount = subtotal - discountAmount;
  const taxAmount = taxableAmount * (taxRate / 100);
  const total = taxableAmount + taxAmount;
  return { subtotal, discountAmount, taxAmount, total };
}

module.exports = {
  generateId,
  generateInvoiceNumber,
  formatCurrency,
  formatDate,
  calculateTotals
};
