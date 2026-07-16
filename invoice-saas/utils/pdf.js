const PDFDocument = require('pdfkit');

function generateInvoicePDF(invoice, client, user) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 50 });
    const buffers = [];

    doc.on('data', buffer => buffers.push(buffer));
    doc.on('end', () => resolve(Buffer.concat(buffers)));
    doc.on('error', reject);

    const pageWidth = doc.page.width - 100;
    let y = 50;

    doc.fontSize(28).font('Helvetica-Bold').fillColor('#1a1a1a')
      .text('FAKTÚRA', 50, y, { align: 'right' });
    y += 45;

    doc.fontSize(10).font('Helvetica').fillColor('#666')
      .text(`Číslo: ${invoice.invoice_number}`, 50, y, { align: 'right' });
    y += 40;

    doc.moveTo(50, y).lineTo(545, y).strokeColor('#e0e0e0').stroke();
    y += 30;

    doc.fontSize(11).font('Helvetica-Bold').fillColor('#333')
      .text('Dodávateľ', 50, y);
    doc.fontSize(10).font('Helvetica').fillColor('#555');
    let infoY = y + 18;
    doc.text(user.name || user.company, 50, infoY);
    if (user.company) doc.text(user.company, 50, infoY + 14);
    if (user.address) doc.text(`${user.address}${user.city ? ', ' + user.city : ''}`, 50, infoY + 28);
    if (user.zip || user.country) doc.text(`${user.zip || ''} ${user.country || ''}`, 50, infoY + 42);
    if (user.vat_id) doc.text(`IČ DPH: ${user.vat_id}`, 50, infoY + 56);

    doc.fontSize(11).font('Helvetica-Bold').fillColor('#333')
      .text('Odberateľ', 300, y);
    doc.fontSize(10).font('Helvetica').fillColor('#555');
    doc.text(client.name, 300, infoY);
    if (client.company) doc.text(client.company, 300, infoY + 14);
    if (client.address) doc.text(`${client.address}${client.city ? ', ' + client.city : ''}`, 300, infoY + 28);
    if (client.zip || client.country) doc.text(`${client.zip || ''} ${client.country || ''}`, 300, infoY + 42);
    if (client.vat_id) doc.text(`IČ DPH: ${client.vat_id}`, 300, infoY + 56);

    const maxInfoY = infoY + 70;
    y = maxInfoY + 20;
    doc.moveTo(50, y).lineTo(545, y).strokeColor('#e0e0e0').stroke();
    y += 15;

    doc.fontSize(10).font('Helvetica').fillColor('#555');
    doc.text(`Dátum vystavenia: ${invoice.issue_date}`, 50, y);
    doc.text(`Dátum splatnosti: ${invoice.due_date}`, 230, y);
    doc.text(`Mena: ${invoice.currency}`, 420, y);
    y += 35;

    const tableTop = y;
    const colWidths = [30, 220, 80, 80, 90];
    const headers = ['#', 'Položka', 'Množstvo', 'Cena/j.', 'Spolu'];

    doc.fontSize(10).font('Helvetica-Bold').fillColor('#fff');
    doc.rect(50, tableTop, 495, 22).fill('#2563eb');
    let xPos = 55;
    headers.forEach((h, i) => {
      doc.fillColor('#fff').text(h, xPos, tableTop + 6, { width: colWidths[i], align: i > 2 ? 'right' : 'left' });
      xPos += colWidths[i];
    });

    const items = JSON.parse(invoice.items);
    let rowY = tableTop + 30;
    doc.fontSize(10).font('Helvetica').fillColor('#333');

    items.forEach((item, idx) => {
      if (idx % 2 === 0) {
        doc.rect(50, rowY - 4, 495, 24).fill('#f8f9fa');
      }
      xPos = 55;
      const values = [
        String(idx + 1),
        item.name || item.description,
        String(item.quantity),
        `${item.price.toFixed(2)}`,
        `${(item.quantity * item.price).toFixed(2)}`
      ];
      values.forEach((v, i) => {
        doc.fillColor('#333').text(v, xPos, rowY, {
          width: colWidths[i],
          align: i > 2 ? 'right' : 'left'
        });
        xPos += colWidths[i];
      });
      rowY += 24;
    });

    y = rowY + 15;
    doc.moveTo(350, y).lineTo(545, y).strokeColor('#e0e0e0').stroke();
    y += 10;

    const summaryX = 350;
    const summaryLabels = {
      'Medzisúčet': invoice.subtotal,
      'Zľava': `${invoice.discount}%`,
      'Daň': `${invoice.tax_rate}%`,
      'CELKOM': invoice.total
    };

    doc.fontSize(10);
    Object.entries(summaryLabels).forEach(([label, value], i) => {
      const isTotal = label === 'CELKOM';
      doc.font(isTotal ? 'Helvetica-Bold' : 'Helvetica').fillColor(isTotal ? '#1a1a1a' : '#555');
      doc.text(label, summaryX, y, { width: 100 });
      doc.text(
        isTotal ? `${value.toFixed(2)} ${invoice.currency}` :
          typeof value === 'string' ? value : `${value.toFixed(2)} ${invoice.currency}`,
        summaryX + 100, y, { width: 95, align: 'right' }
      );
      y += 18;
    });

    if (invoice.notes) {
      y += 20;
      doc.fontSize(10).font('Helvetica-Bold').fillColor('#333').text('Poznámka:', 50, y);
      doc.fontSize(9).font('Helvetica').fillColor('#666').text(invoice.notes, 50, y + 16, { width: 495 });
    }

    y = doc.page.height - 60;
    doc.fontSize(8).font('Helvetica').fillColor('#999');
    doc.text('Vygenerované pomocou Invoice SaaS', 50, y, { align: 'center', width: 495 });

    doc.end();
  });
}

module.exports = { generateInvoicePDF };
