document.addEventListener('DOMContentLoaded', function () {
  setupInvoiceForm();
});

function setupInvoiceForm() {
  const container = document.getElementById('itemsContainer');
  const addBtn = document.getElementById('addItem');
  const form = document.getElementById('invoiceForm');
  if (!container || !addBtn || !form) return;

  let itemCount = 1;

  updateItemTotals();

  addBtn.addEventListener('click', function () {
    const items = container.querySelectorAll('.invoice-item');
    items.forEach((item, idx) => {
      const removeBtn = item.querySelector('.remove-item');
      if (removeBtn) removeBtn.style.display = 'inline-flex';
    });

    const div = document.createElement('div');
    div.className = 'invoice-item';
    div.dataset.index = itemCount;
    div.innerHTML = `
      <input type="text" name="item_name_${itemCount}" class="form-control item-name" placeholder="Názov položky" required>
      <input type="number" name="item_qty_${itemCount}" class="form-control item-qty" placeholder="Množstvo" value="1" min="1" required>
      <input type="number" name="item_price_${itemCount}" class="form-control item-price" placeholder="Cena za jednotku" step="0.01" min="0" required>
      <span class="item-total">0.00 €</span>
      <button type="button" class="btn btn-sm btn-danger remove-item">×</button>
    `;
    container.appendChild(div);
    itemCount++;
    updateItemTotals();
  });

  container.addEventListener('click', function (e) {
    if (e.target.classList.contains('remove-item')) {
      const items = container.querySelectorAll('.invoice-item');
      if (items.length <= 1) return;
      e.target.closest('.invoice-item').remove();
      updateItemTotals();
    }
  });

  container.addEventListener('input', function (e) {
    if (e.target.classList.contains('item-qty') || e.target.classList.contains('item-price')) {
      updateItemTotals();
    }
  });

  form.addEventListener('submit', function (e) {
    const items = [];
    const itemEls = container.querySelectorAll('.invoice-item');
    itemEls.forEach(item => {
      const name = item.querySelector('.item-name').value;
      const qty = parseFloat(item.querySelector('.item-qty').value) || 0;
      const price = parseFloat(item.querySelector('.item-price').value) || 0;
      if (name && qty > 0) {
        items.push({ name, quantity: qty, price });
      }
    });
    document.getElementById('itemsJson').value = JSON.stringify(items);
  });
}

function updateItemTotals() {
  const items = document.querySelectorAll('.invoice-item');
  items.forEach(item => {
    const qty = parseFloat(item.querySelector('.item-qty').value) || 0;
    const price = parseFloat(item.querySelector('.item-price').value) || 0;
    const totalEl = item.querySelector('.item-total');
    if (totalEl) {
      totalEl.textContent = (qty * price).toFixed(2) + ' €';
    }
  });
}

function showAddClient() {
  const form = document.getElementById('addClientForm');
  if (form) form.style.display = form.style.display === 'none' ? 'block' : 'none';
}
