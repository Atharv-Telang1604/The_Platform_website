const generateInvoiceHTML = ({ invoiceNumber, booking, user, space }) => {
    const formatINR = (n) => `₹${Number(n).toLocaleString('en-IN')}`;
    const formatDT = (iso) => new Date(iso).toLocaleString('en-IN');

    return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>Invoice ${invoiceNumber}</title>
<style>
  body{font-family:Arial,sans-serif;max-width:700px;margin:40px auto;color:#111}
  .header{display:flex;justify-content:space-between;border-bottom:3px solid #ef4437;padding-bottom:16px}
  .brand{font-size:28px;font-weight:bold;color:#ef4437}
  table{width:100%;border-collapse:collapse;margin:24px 0}
  th,td{padding:10px;text-align:left;border-bottom:1px solid #eee}
  th{background:#f9f9f9}
  .total{font-size:20px;font-weight:bold;color:#ef4437}
</style></head><body>
  <div class="header">
    <div><div class="brand">THE PLATFORM</div><div>Creative Studio & Workspace, Pune</div></div>
    <div><strong>Invoice</strong><br>${invoiceNumber}<br>${new Date().toLocaleDateString('en-IN')}</div>
  </div>
  <p><strong>Bill To:</strong> ${user.name}<br>${user.email || ''} ${user.phone || ''}</p>
  <table>
    <tr><th>Space</th><th>Date & Time</th><th>Duration</th><th>Amount</th></tr>
    <tr>
      <td>${space.name}</td>
      <td>${formatDT(booking.start_time)} – ${formatDT(booking.end_time)}</td>
      <td>${booking.duration_hours}h (${booking.booking_type || 'hourly'})</td>
      <td>${formatINR(booking.total_price)}</td>
    </tr>
  </table>
  <p class="total">Total: ${formatINR(booking.total_price)}</p>
  <p style="color:#666;font-size:12px">Payment Status: ${booking.payment_status} | Order: ${booking.razorpay_order_id}</p>
</body></html>`;
};

const generateInvoiceNumber = () => `TP-${Date.now().toString().slice(-8)}`;

module.exports = { generateInvoiceHTML, generateInvoiceNumber };
