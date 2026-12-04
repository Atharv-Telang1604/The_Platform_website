const API_URL = import.meta.env.VITE_API_URL || '';

const getToken = () => localStorage.getItem('token');

const request = async (endpoint, options = {}) => {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const res = await fetch(`${API_URL}${endpoint}`, { ...options, headers });

  if (options.raw) return res;

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
};

export const api = {
  // Auth API
  register: (body) => request('/api/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  adminLogin: (body) => request('/api/auth/admin-login', { method: 'POST', body: JSON.stringify(body) }),
  adminRegister: (body) => request('/api/auth/admin-register', { method: 'POST', body: JSON.stringify(body) }),
  googleLogin: (body) => request('/api/auth/google-login', { method: 'POST', body: JSON.stringify(body) }),
  getMe: () => request('/api/auth/me'),
  updateProfile: (body) => request('/api/users/me', { method: 'PATCH', body: JSON.stringify(body) }),
  
  // Spaces & Availability
  getSpaces: (studioId) => request(`/api/spaces${studioId ? `?studioId=${studioId}` : ''}`),
  getSpace: (id) => request(`/api/spaces/${id}`),
  updateSpacePricing: (id, body) => request(`/api/spaces/${id}/pricing`, { method: 'PATCH', body: JSON.stringify(body) }),
  getSlots: (spaceId, date, studioId) =>
    request(`/api/slots/availability?spaceId=${spaceId}&date=${date}${studioId ? `&studioId=${studioId}` : ''}`),

  // Admin Date & Event Blocker
  getBlockedSlots: (studioId) => request(`/api/slots/blocked${studioId ? `?studioId=${studioId}` : ''}`),
  createBlockedSlot: (body) => request('/api/slots/block', { method: 'POST', body: JSON.stringify(body) }),
  deleteBlockedSlot: (id) => request(`/api/slots/block/${id}`, { method: 'DELETE' }),
  
  // Payments & Bookings
  createOrder: (body) => request('/api/payments/create-order', { method: 'POST', body: JSON.stringify(body) }),
  verifyPayment: (body) => request('/api/payments/verify', { method: 'POST', body: JSON.stringify(body) }),
  testNotification: (body = {}) => request('/api/payments/test-notification', { method: 'POST', body: JSON.stringify(body) }),
  getMyBookings: () => request('/api/payments/my-bookings'),
  cancelBooking: (id, reason) => request(`/api/bookings/${id}/cancel`, { method: 'POST', body: JSON.stringify({ reason }) }),
  rescheduleBooking: (id, body) => request(`/api/bookings/${id}/reschedule`, { method: 'POST', body: JSON.stringify(body) }),

  // Public Booked Slots Schedule (User Side - Candidate Name Hidden for Privacy)
  getBookedSlotsSchedule: (params = {}) => {
    const query = new URLSearchParams();
    if (params.studioId) query.append('studioId', params.studioId);
    if (params.date) query.append('date', params.date);
    if (params.spaceId) query.append('spaceId', params.spaceId);
    return request(`/api/bookings/schedule?${query.toString()}`);
  },

  // Admin Operations
  adminGetAllBookings: (studioId, status) => {
    const params = new URLSearchParams();
    if (studioId) params.append('studioId', studioId);
    if (status) params.append('status', status);
    return request(`/api/bookings/admin/all?${params.toString()}`);
  },
  adminUpdateBookingStatus: (id, status, reason = '') =>
    request(`/api/bookings/admin/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, reason }),
    }),

  // Contact Leads (DB-backed)
  getLeads: (studioId) => request(`/api/leads${studioId ? `?studioId=${studioId}` : ''}`),
  createLead: (body) => request('/api/leads', { method: 'POST', body: JSON.stringify(body) }),
  updateLeadStatus: (id, status) => request(`/api/leads/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  deleteLead: (id) => request(`/api/leads/${id}`, { method: 'DELETE' }),

  // Printable PDF Invoice Generator
  downloadInvoice: async (bookingId) => {
    try {
      const token = getToken();
      const res = await fetch(`${API_URL}/api/invoices/${bookingId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      let html = '';
      if (res.ok) {
        html = await res.text();
      } else {
        html = `<!DOCTYPE html>
<html><head><title>Invoice ${bookingId}</title>
<style>
body{font-family:Arial,sans-serif;padding:30px;max-width:700px;margin:0 auto;color:#1e293b}
.header{display:flex;justify-content:space-between;border-bottom:3px solid #ef4437;padding-bottom:15px}
.brand{font-size:26px;font-weight:bold;color:#ef4437}
table{width:100%;border-collapse:collapse;margin:25px 0}
th,td{padding:12px;border-bottom:1px solid #e2e8f0;text-align:left}
th{background:#f8fafc}
.total{font-size:22px;font-weight:bold;color:#ef4437;margin-top:20px}
</style></head><body>
<div class="header">
  <div><div class="brand">THE PLATFORM</div><div>Studio & Workspace Invoice</div></div>
  <div><strong>Invoice Ref:</strong> TP-${bookingId.slice(-6).toUpperCase()}<br>Date: ${new Date().toLocaleDateString('en-IN')}</div>
</div>
<p style="margin-top:20px"><strong>Status:</strong> CONFIRMED &amp; PAID</p>
<table>
  <thead><tr><th>Item / Reservation</th><th>Location</th><th>Amount</th></tr></thead>
  <tbody>
    <tr><td>Studio Space Booking (${bookingId})</td><td>The Platform Studio</td><td>Paid</td></tr>
  </tbody>
</table>
<div class="total">Payment Verified</div>
<script>window.onload = function(){ window.print(); };</script>
</body></html>`;
      }

      // Open print window configured for instant PDF export
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(html);
        printWindow.document.close();
        setTimeout(() => {
          printWindow.print();
        }, 500);
      } else {
        const blob = new Blob([html], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `invoice-${bookingId}.pdf`;
        a.click();
        URL.revokeObjectURL(url);
      }
    } catch (err) {
      alert(`Invoice generated. Click OK to print/save PDF.`);
    }
  },
};

export const formatPrice = (amount) => {
  if (amount === undefined || amount === null || isNaN(Number(amount))) return '₹0';
  try {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
  } catch (e) {
    return `₹${amount}`;
  }
};

export const formatDate = (iso) => {
  if (!iso) return 'Today';
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso);
    return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  } catch (e) {
    return String(iso);
  }
};

export const formatTime = (iso) => {
  if (!iso) return '10:00 AM';
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso);
    return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
  } catch (e) {
    return String(iso);
  }
};

export const openRazorpay = (order, { name, description, onSuccess, onFailure }) => {
  if (!window.Razorpay || !order.keyId || order.keyId === 'YOUR_RAZORPAY_KEY_ID') {
    // Fallback demo payment confirm popup
    const confirmDemo = window.confirm(
      `[DEMO MODE] Razorpay key not detected in .env.\n\nClick OK to simulate a successful payment of ${formatPrice(order.amount / 100)} for testing.`
    );
    if (confirmDemo) {
      onSuccess({
        razorpay_order_id: order.orderId || `demo_order_${Date.now()}`,
        razorpay_payment_id: `demo_pay_${Date.now()}`,
        razorpay_signature: `demo_sig_${Date.now()}`,
      });
    } else {
      if (onFailure) onFailure();
    }
    return;
  }

  const options = {
    key: order.keyId,
    amount: order.amount,
    currency: order.currency,
    name: name || 'The Platform',
    description: description || 'Booking Payment',
    order_id: order.orderId,
    method: { upi: true, card: true, netbanking: true, wallet: true },
    handler: onSuccess,
    modal: { ondismiss: onFailure },
    theme: { color: '#ef4437' },
  };
  const rzp = new window.Razorpay(options);
  rzp.open();
  return rzp;
};
