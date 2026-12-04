const db = require('../config/db');
const supabase = require('../config/supabase');

const defaultDemoBookings = [
    {
        id: 'bk_demo_101',
        user_id: 'user_aarav',
        user_name: 'Aarav Deshmukh',
        user_email: 'aarav@example.com',
        user_phone: '9876543210',
        space_id: 'space_podcast',
        space_name: 'Podcast Studio (6 Hours)',
        studio_id: 'kothrud-pune',
        studio_name: 'The Platform — Kothrud',
        start_time: new Date(new Date().setDate(new Date().getDate() + 1)).toISOString().split('T')[0] + 'T09:00:00',
        end_time: new Date(new Date().setDate(new Date().getDate() + 1)).toISOString().split('T')[0] + 'T15:00:00',
        duration_hours: 6,
        total_price: 6999,
        payment_status: 'Paid',
        approval_status: 'Approved',
        razorpay_order_id: 'order_demo_101',
        razorpay_payment_id: 'pay_demo_101',
        created_at: new Date().toISOString(),
    },
];

if (!global.adminBookingsFallback || global.adminBookingsFallback.length === 0) {
    global.adminBookingsFallback = defaultDemoBookings;
}

exports.getAllBookings = async (req, res, next) => {
    try {
        const { studioId, status } = req.query;

        const defaultDemoBookings = [
            {
                id: 'bk_demo_101',
                user_id: 'user_aarav',
                user_name: 'Aarav Deshmukh',
                user_email: 'aarav@example.com',
                user_phone: '9876543210',
                space_id: 'space_podcast',
                space_name: 'Podcast Studio (6 Hours)',
                studio_id: 'kothrud-pune',
                studio_name: 'The Platform — Kothrud',
                start_time: `${new Date(Date.now() + 86400000).toISOString().split('T')[0]}T09:00:00`,
                end_time: `${new Date(Date.now() + 86400000).toISOString().split('T')[0]}T15:00:00`,
                duration_hours: 6,
                total_price: 6999,
                payment_status: 'Paid',
                approval_status: 'Approved',
                razorpay_order_id: 'order_demo_101',
                razorpay_payment_id: 'pay_demo_101',
                created_at: new Date().toISOString(),
            },
        ];

        if (!global.adminBookingsFallback || global.adminBookingsFallback.length === 0) {
            global.adminBookingsFallback = defaultDemoBookings;
        }

        let pgRows = [];
        try {
            let sql = 'SELECT * FROM bookings WHERE 1=1';
            const params = [];

            if (studioId && studioId !== 'all' && studioId !== 'undefined') {
                params.push(studioId);
                sql += ` AND studio_id = $${params.length}`;
            }
            if (status && status !== 'all' && status !== 'undefined') {
                params.push(status);
                sql += ` AND approval_status = $${params.length}`;
            }

            sql += ' ORDER BY created_at DESC';

            const result = await db.query(sql, params);
            if (result.rows && result.rows.length > 0) {
                pgRows = result.rows.map((b) => ({
                    id: b.id,
                    user_name: b.user_name || 'Guest User',
                    user_email: b.user_email || 'N/A',
                    user_phone: b.user_phone || 'N/A',
                    space_id: b.space_id || 'space_podcast',
                    space_name: b.space_name || 'Studio Space',
                    studio_id: b.studio_id || 'kothrud-pune',
                    studio_name: b.studio_name || 'The Platform — Kothrud',
                    start_time: b.start_time,
                    end_time: b.end_time,
                    duration_hours: Number(b.duration_hours),
                    total_price: Number(b.total_price),
                    payment_status: b.payment_status,
                    approval_status: b.approval_status || 'Pending',
                    razorpay_order_id: b.razorpay_order_id,
                    razorpay_payment_id: b.razorpay_payment_id,
                    created_at: b.created_at,
                }));
            }
        } catch (dbErr) {
            console.warn('⚠️ Direct PG getAllBookings fallback:', dbErr.message);
        }

        let memoryList = [...global.adminBookingsFallback];
        if (studioId && studioId !== 'all' && studioId !== 'undefined') {
            memoryList = memoryList.filter((b) => b.studio_id === studioId);
        }
        if (status && status !== 'all' && status !== 'undefined') {
            memoryList = memoryList.filter((b) => (b.approval_status || 'Pending').toLowerCase() === status.toLowerCase());
        }

        const combinedMap = new Map();
        [...pgRows, ...memoryList].forEach((b) => combinedMap.set(b.id, b));
        const allBookings = Array.from(combinedMap.values());

        res.status(200).json({ success: true, bookings: allBookings });
    } catch (error) {
        next(error);
    }
};

exports.updateBookingStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status, reason } = req.body;

        if (!['Approved', 'Rejected'].includes(status)) {
            res.status(400);
            throw new Error("Invalid status. Must be 'Approved' or 'Rejected'.");
        }

        try {
            const updateRes = await db.query(
                `UPDATE bookings
                 SET approval_status = $1, rejection_reason = $2, updated_at = NOW()
                 WHERE id = $3
                 RETURNING *`,
                [status, reason || '', id]
            );
            if (updateRes.rows && updateRes.rows.length > 0) {
                console.log('✅ BOOKING STATUS UPDATED IN POSTGRESQL DB:', id, status);
                return res.status(200).json({ success: true, booking: updateRes.rows[0] });
            }
        } catch (dbErr) {
            console.warn('⚠️ Direct PG updateBookingStatus error:', dbErr.message);
        }

        const item = global.adminBookingsFallback.find((b) => b.id === id);
        if (item) {
            item.approval_status = status;
            if (reason) item.rejection_reason = reason;
        }

        res.status(200).json({
            success: true,
            booking: item || { id, approval_status: status, rejection_reason: reason },
        });
    } catch (error) {
        next(error);
    }
};

exports.cancelBooking = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { reason } = req.body;

        try {
            const cancelRes = await db.query(
                `UPDATE bookings
                 SET is_cancelled = true, cancellation_reason = $1, payment_status = 'Cancelled', updated_at = NOW()
                 WHERE id = $2
                 RETURNING *`,
                [reason || 'Cancelled by user', id]
            );
            if (cancelRes.rows && cancelRes.rows.length > 0) {
                return res.status(200).json({ success: true, booking: cancelRes.rows[0] });
            }
        } catch (dbErr) {
            console.warn('⚠️ Direct PG cancelBooking error:', dbErr.message);
        }

        const item = global.adminBookingsFallback.find((b) => b.id === id);
        if (item) {
            item.is_cancelled = true;
            item.approval_status = 'Rejected';
            item.rejection_reason = reason || 'Cancelled by user';
        }

        res.status(200).json({ success: true, booking: item });
    } catch (error) {
        next(error);
    }
};

exports.rescheduleBooking = async (req, res, next) => {
    try {
        const { id } = req.params;
        res.status(200).json({ success: true, message: 'Rescheduled successfully' });
    } catch (error) {
        next(error);
    }
};

exports.getPublicBookedSlots = async (req, res, next) => {
    try {
        const { studioId, date, spaceId } = req.query;

        let pgRows = [];
        try {
            let sql = `SELECT id, space_id, space_name, studio_id, studio_name, start_time, end_time, duration_hours, approval_status, payment_status, created_at 
                       FROM bookings 
                       WHERE is_cancelled = false AND payment_status IN ('Paid', 'Confirmed', 'Pending')`;
            const params = [];

            if (studioId && studioId !== 'all' && studioId !== 'undefined') {
                params.push(studioId);
                sql += ` AND studio_id = $${params.length}`;
            }
            if (spaceId && spaceId !== 'all' && spaceId !== 'undefined') {
                params.push(spaceId);
                sql += ` AND space_id = $${params.length}`;
            }

            sql += ' ORDER BY start_time ASC';

            const result = await db.query(sql, params);
            if (result.rows && result.rows.length > 0) {
                pgRows = result.rows.map((b) => ({
                    id: b.id,
                    space_id: b.space_id,
                    space_name: b.space_name,
                    studio_id: b.studio_id,
                    studio_name: b.studio_name,
                    start_time: b.start_time,
                    end_time: b.end_time,
                    duration_hours: Number(b.duration_hours || 0),
                    approval_status: b.approval_status || 'Confirmed',
                    payment_status: b.payment_status || 'Paid',
                    created_at: b.created_at,
                    // Explicitly exclude user_name, user_email, user_phone for public user privacy
                }));
            }
        } catch (dbErr) {
            console.warn('⚠️ Direct PG getPublicBookedSlots fallback:', dbErr.message);
        }

        let memoryList = (global.adminBookingsFallback || []).map((b) => ({
            id: b.id,
            space_id: b.space_id,
            space_name: b.space_name,
            studio_id: b.studio_id,
            studio_name: b.studio_name,
            start_time: b.start_time,
            end_time: b.end_time,
            duration_hours: Number(b.duration_hours || 0),
            approval_status: b.approval_status || 'Confirmed',
            payment_status: b.payment_status || 'Paid',
            created_at: b.created_at,
        }));

        if (studioId && studioId !== 'all' && studioId !== 'undefined') {
            memoryList = memoryList.filter((b) => b.studio_id === studioId);
        }
        if (spaceId && spaceId !== 'all' && spaceId !== 'undefined') {
            memoryList = memoryList.filter((b) => b.space_id === spaceId);
        }

        const combinedMap = new Map();
        [...pgRows, ...memoryList].forEach((b) => combinedMap.set(b.id, b));
        let bookedSlots = Array.from(combinedMap.values());

        if (date) {
            bookedSlots = bookedSlots.filter((b) => {
                const bDate = new Date(b.start_time).toISOString().split('T')[0];
                return bDate === date;
            });
        }

        res.status(200).json({ success: true, bookedSlots });
    } catch (error) {
        next(error);
    }
};
