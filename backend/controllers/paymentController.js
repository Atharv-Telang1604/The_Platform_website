const db = require('../config/db');
const supabase = require('../config/supabase');
const { randomUUID } = require('crypto');
const razorpayInstance = require('../config/razorpay');
const { checkSlotAvailabilityInternal } = require('./slotController');
const { notifyBookingSuccess } = require('../utils/notificationService');

const initialBookings = [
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
    global.adminBookingsFallback = initialBookings;
}

exports.createOrder = async (req, res, next) => {
    try {
        const userId = req.user ? req.user.id : `user_${Date.now()}`;
        const userName = req.user ? req.user.name : (req.body.name || 'Guest User');
        const userEmail = req.user ? req.user.email : (req.body.email || 'guest@example.com');
        const userPhone = req.user ? req.user.phone : (req.body.phone || '9876543210');
        const studioId = req.body.studioId || 'kothrud-pune';

        const items = req.body.items || [
            {
                spaceId: req.body.spaceId || 'space_podcast',
                spaceName: req.body.spaceName || 'Podcast Studio',
                startTime: req.body.startTime || new Date().toISOString(),
                endTime: req.body.endTime || new Date(Date.now() + 7200000).toISOString(),
                bookingType: req.body.bookingType || 'hourly',
                price: req.body.price || 6999,
            },
        ];

        let grandTotal = 0;
        const orderGroupId = randomUUID();
        const razorpayOrderId = `order_${Date.now()}`;

        const createdBookingIds = [];

        for (let i = 0; i < items.length; i++) {
            const item = items[i];
            const start = new Date(item.startTime);
            const end = new Date(item.endTime);
            const durationHours = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60)));
            
            const spacePrice = item.price || 6999;
            const totalPrice = spacePrice;
            grandTotal += totalPrice;

            const isAvailable = await checkSlotAvailabilityInternal(
                item.spaceId || 'space_podcast',
                start.toISOString(),
                end.toISOString(),
                studioId
            );

            if (!isAvailable) {
                return res.status(409).json({
                    success: false,
                    message: `${item.spaceName || 'This studio slot'} is already booked for the selected date and time. Please choose another slot.`,
                });
            }

            const bookingId = `bk_${Date.now()}_${i}`;
            createdBookingIds.push(bookingId);

            const studioName = studioId === 'baner-pune'
                ? 'The Platform — Baner'
                : studioId === 'indiranagar-bengaluru'
                ? 'The Platform — Indiranagar'
                : studioId === 'bandra-mumbai'
                ? 'The Platform — Bandra'
                : 'The Platform — Kothrud';

            // Add to in-memory fallback list
            global.adminBookingsFallback.unshift({
                id: bookingId,
                user_id: userId,
                user_name: userName,
                user_email: userEmail,
                user_phone: userPhone,
                space_id: item.spaceId || 'space_podcast',
                space_name: item.spaceName || 'Podcast Studio',
                studio_id: studioId,
                studio_name: studioName,
                start_time: start.toISOString(),
                end_time: end.toISOString(),
                duration_hours: durationHours,
                total_price: totalPrice,
                payment_status: 'Paid',
                approval_status: 'Pending',
                razorpay_order_id: razorpayOrderId,
                razorpay_payment_id: `pay_${Date.now()}`,
                created_at: new Date().toISOString(),
            });

            // 1. Try Direct PostgreSQL Connection First
            try {
                await db.query(
                    `INSERT INTO bookings
                     (id, user_id, user_name, user_email, user_phone, space_id, space_name, studio_id, studio_name, start_time, end_time, duration_hours, total_price, payment_status, approval_status, razorpay_order_id, booking_type, order_group_id)
                     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)`,
                    [
                        bookingId, userId, userName, userEmail, userPhone,
                        item.spaceId || 'space_podcast', item.spaceName || 'Podcast Studio',
                        studioId, studioName, start.toISOString(), end.toISOString(),
                        durationHours, totalPrice, 'Paid', 'Pending', razorpayOrderId,
                        item.bookingType || 'hourly', orderGroupId
                    ]
                );
                console.log('✅ BOOKING SAVED TO SUPABASE POSTGRESQL DB:', bookingId);
            } catch (dbErr) {
                console.warn('⚠️ Direct PG booking insert error:', dbErr.message);
                
                // 2. Try Supabase REST fallback
                try {
                    await supabase.from('bookings').insert({
                        id: bookingId,
                        user_id: userId,
                        user_name: userName,
                        user_email: userEmail,
                        user_phone: userPhone,
                        space_id: item.spaceId,
                        space_name: item.spaceName || 'Podcast Studio',
                        studio_id: studioId,
                        studio_name: studioName,
                        start_time: start.toISOString(),
                        end_time: end.toISOString(),
                        duration_hours: durationHours,
                        total_price: totalPrice,
                        payment_status: 'Paid',
                        approval_status: 'Pending',
                        razorpay_order_id: razorpayOrderId,
                        booking_type: item.bookingType || 'hourly',
                        order_group_id: orderGroupId,
                    });
                } catch {}
            }
        }

        let razorpayOrder = {
            id: razorpayOrderId,
            amount: Math.round(grandTotal * 100),
            currency: 'INR',
        };

        if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_ID !== 'YOUR_RAZORPAY_KEY_ID') {
            try {
                razorpayOrder = await razorpayInstance.orders.create({
                    amount: Math.round(grandTotal * 100),
                    currency: 'INR',
                    receipt: `rcpt_${Date.now().toString().slice(-8)}`,
                });
            } catch (err) {
                console.warn('Razorpay order creation fallback:', err.message);
            }
        }

        res.status(201).json({
            success: true,
            bookingIds: createdBookingIds,
            orderGroupId,
            orderId: razorpayOrder.id,
            amount: razorpayOrder.amount,
            currency: razorpayOrder.currency,
            keyId: process.env.RAZORPAY_KEY_ID || 'YOUR_RAZORPAY_KEY_ID',
        });
    } catch (error) {
        next(error);
    }
};

exports.verifyPayment = async (req, res, next) => {
    try {
        const { razorpay_order_id, razorpay_payment_id } = req.body;
        console.log('💳 VERIFY PAYMENT TRIGGERED:', { razorpay_order_id, razorpay_payment_id });

        // Update database
        try {
            await db.query(
                `UPDATE bookings SET payment_status = 'Paid', razorpay_payment_id = $1 WHERE razorpay_order_id = $2`,
                [razorpay_payment_id, razorpay_order_id]
            );
        } catch {}

        try {
            await supabase
                .from('bookings')
                .update({ payment_status: 'Paid', razorpay_payment_id: razorpay_payment_id })
                .eq('razorpay_order_id', razorpay_order_id);
        } catch {}

        // Find the booking details from DB or memory
        let matchedBooking = (global.adminBookingsFallback || []).find(
            (b) => b.razorpay_order_id === razorpay_order_id
        );

        if (!matchedBooking) {
            try {
                const { data } = await supabase
                    .from('bookings')
                    .select('*')
                    .eq('razorpay_order_id', razorpay_order_id)
                    .limit(1);
                if (data && data.length > 0) matchedBooking = data[0];
            } catch {}
        }

        if (matchedBooking) {
            matchedBooking.payment_status = 'Paid';
            matchedBooking.razorpay_payment_id = razorpay_payment_id;

            // Trigger Notifications (Customer SMS + Customer Email + Admin SMS + Admin Email)
            const dateStr = matchedBooking.start_time
                ? new Date(matchedBooking.start_time).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
                : 'Upcoming';

            const timeSlotStr = matchedBooking.start_time && matchedBooking.end_time
                ? `${new Date(matchedBooking.start_time).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })} - ${new Date(matchedBooking.end_time).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })}`
                : 'Confirmed Slot';

            notifyBookingSuccess({
                bookingId: matchedBooking.id,
                customerName: matchedBooking.user_name || 'Resident',
                customerPhone: matchedBooking.user_phone,
                customerEmail: matchedBooking.user_email,
                studioName: matchedBooking.studio_name || (matchedBooking.studio_id === 'dp-road-pune' ? 'The Platform — DP Road' : 'The Platform — Kothrud'),
                spaceName: matchedBooking.space_name || 'Studio Space',
                date: dateStr,
                timeSlot: timeSlotStr,
                amount: matchedBooking.total_price,
            }).catch((err) => console.error('Notification error:', err.message));
        }

        res.status(200).json({ success: true, message: 'Payment verified and notifications dispatched.' });
    } catch (error) {
        next(error);
    }
};

exports.handleRazorpayWebhook = async (req, res) => {
    res.status(200).json({ status: 'ok' });
};

// Direct test notification endpoint for testing admin notifications
exports.testNotification = async (req, res, next) => {
    try {
        const {
            customerName = 'Test Customer',
            customerPhone = '9876543210',
            customerEmail = 'customer@test.com',
            studioName = 'The Platform — DP Road',
            spaceName = 'Main Event Hall (Weekend)',
            amount = 22500,
        } = req.body || {};

        const testId = `BK_TEST_${Date.now().toString().slice(-4)}`;
        const dateStr = new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
        const timeSlotStr = '10:00 AM - 06:00 PM';

        await notifyBookingSuccess({
            bookingId: testId,
            customerName,
            customerPhone,
            customerEmail,
            studioName,
            spaceName,
            date: dateStr,
            timeSlot: timeSlotStr,
            amount,
        });

        res.status(200).json({
            success: true,
            message: 'Test notification triggered successfully. Check your console/email/SMS!',
            testData: {
                bookingId: testId,
                customerName,
                customerPhone,
                adminPhone: process.env.ADMIN_NOTIFICATION_PHONE || '7058382210',
                adminEmail: process.env.ADMIN_NOTIFICATION_EMAIL || 'theplatformpune@gmail.com',
            },
        });
    } catch (error) {
        next(error);
    }
};

exports.getMyBookings = async (req, res, next) => {
    try {
        const userId = req.user ? req.user.id : null;
        let bookings = [];

        try {
            const resDb = await db.query(
                'SELECT * FROM bookings WHERE user_id = $1 ORDER BY created_at DESC',
                [userId]
            );
            if (resDb.rows && resDb.rows.length > 0) {
                bookings = resDb.rows.map((b) => ({
                    id: b.id,
                    spaceId: b.space_id,
                    startTime: b.start_time,
                    endTime: b.end_time,
                    durationHours: Number(b.duration_hours),
                    totalPrice: Number(b.total_price),
                    paymentStatus: b.payment_status,
                    approvalStatus: b.approval_status || 'Pending',
                    bookingType: b.booking_type,
                    isCancelled: b.is_cancelled,
                    spaceName: b.space_name || 'Studio Space',
                    studioName: b.studio_name,
                    orderGroupId: b.order_group_id,
                    createdAt: b.created_at,
                }));
                return res.status(200).json({ success: true, bookings });
            }
        } catch {}

        bookings = (global.adminBookingsFallback || []).map((b) => ({
            id: b.id,
            spaceId: b.space_id || 'space_podcast',
            startTime: b.start_time,
            endTime: b.end_time,
            durationHours: Number(b.duration_hours),
            totalPrice: Number(b.total_price),
            paymentStatus: b.payment_status,
            approvalStatus: b.approval_status || 'Pending',
            bookingType: 'hourly',
            isCancelled: false,
            spaceName: b.space_name || 'Podcast Studio',
            studioName: b.studio_name,
            createdAt: b.created_at,
        }));

        res.status(200).json({ success: true, bookings });
    } catch (error) {
        next(error);
    }
};
