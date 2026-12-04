const db = require('../config/db');
const supabase = require('../config/supabase');
const { generateInvoiceHTML, generateInvoiceNumber } = require('../utils/invoiceGenerator');

exports.getInvoice = async (req, res, next) => {
    try {
        const { bookingId } = req.params;
        let booking = null;

        try {
            const resBk = await db.query('SELECT * FROM bookings WHERE id = $1 LIMIT 1', [bookingId]);
            if (resBk.rows && resBk.rows.length > 0) {
                booking = resBk.rows[0];
            }
        } catch {}

        if (!booking) {
            try {
                const { data } = await supabase
                    .from('bookings')
                    .select('*')
                    .eq('id', bookingId)
                    .single();
                booking = data;
            } catch {}
        }

        if (!booking) {
            booking = (global.adminBookingsFallback || []).find((b) => b.id === bookingId);
        }

        if (!booking) {
            res.status(404);
            throw new Error('Booking record not found.');
        }

        let invoiceNumber = `TP-${bookingId.slice(-6).toUpperCase()}`;

        try {
            const resInv = await db.query('SELECT * FROM invoices WHERE booking_id = $1 LIMIT 1', [bookingId]);
            if (resInv.rows && resInv.rows.length > 0) {
                invoiceNumber = resInv.rows[0].invoice_number;
            } else {
                invoiceNumber = generateInvoiceNumber();
                await db.query(
                    `INSERT INTO invoices (booking_id, invoice_number, invoice_data)
                     VALUES ($1, $2, $3)`,
                    [bookingId, invoiceNumber, JSON.stringify({ total: booking.total_price, space: booking.space_name })]
                );
            }
        } catch {}

        const html = generateInvoiceHTML({
            invoiceNumber,
            booking,
            user: { name: booking.user_name || 'Guest User', email: booking.user_email || 'guest@example.com', phone: booking.user_phone || '9876543210' },
            space: { name: booking.space_name || 'Studio Space' },
        });

        res.setHeader('Content-Type', 'text/html');
        res.send(html);
    } catch (error) {
        next(error);
    }
};

exports.getInvoiceData = async (req, res, next) => {
    try {
        const { bookingId } = req.params;
        let invoiceNumber = `TP-${bookingId.slice(-6).toUpperCase()}`;

        try {
            const resInv = await db.query('SELECT invoice_number, created_at FROM invoices WHERE booking_id = $1 LIMIT 1', [bookingId]);
            if (resInv.rows && resInv.rows.length > 0) {
                return res.status(200).json({ success: true, invoice: resInv.rows[0] });
            }
        } catch {}

        res.status(200).json({ success: true, invoice: { invoice_number: invoiceNumber, created_at: new Date().toISOString() } });
    } catch (error) {
        next(error);
    }
};
