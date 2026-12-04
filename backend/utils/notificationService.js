const nodemailer = require('nodemailer');

/**
 * Clean 10-digit Indian mobile number to format with +91 or 91
 */
const formatIndianPhone = (phone) => {
    if (!phone) return null;
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 10) return `91${cleaned}`;
    if (cleaned.length === 12 && cleaned.startsWith('91')) return cleaned;
    return cleaned;
};

/**
 * Dispatches SMS or WhatsApp notification to customer and admin
 * Supports Fast2SMS, MSG91, Twilio WhatsApp, or Development Console Fallback
 */
const sendSMSOrWhatsApp = async ({ recipientPhone, message, type = 'customer' }) => {
    const formattedPhone = formatIndianPhone(recipientPhone);
    const gateway = process.env.SMS_GATEWAY_TYPE || 'dev'; // 'fast2sms' | 'msg91' | 'twilio' | 'dev'

    console.log(`\n======================================================`);
    console.log(`📱 [SMS/WhatsApp Notification - ${type.toUpperCase()}]`);
    console.log(`To: +${formattedPhone || recipientPhone}`);
    console.log(`Message:\n"${message}"`);
    console.log(`======================================================\n`);

    // 1. Fast2SMS Quick Transactional SMS (India domestic)
    if (gateway === 'fast2sms' && process.env.FAST2SMS_API_KEY && formattedPhone) {
        try {
            const raw10Digit = formattedPhone.slice(-10);
            const res = await fetch('https://www.fast2sms.com/dev/bulkV2', {
                method: 'POST',
                headers: {
                    'authorization': process.env.FAST2SMS_API_KEY,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    route: 'q',
                    message: message,
                    language: 'english',
                    flash: 0,
                    numbers: raw10Digit,
                }),
            });
            const data = await res.json();
            console.log(`✅ [Fast2SMS] Dispatched to +91${raw10Digit}:`, data.message || 'OK');
            return { success: true, provider: 'fast2sms', data };
        } catch (err) {
            console.error('❌ [Fast2SMS Error]:', err.message);
        }
    }

    // 2. MSG91 SMS / WhatsApp / Flow
    if (gateway === 'msg91' && process.env.MSG91_AUTH_KEY && formattedPhone) {
        try {
            let res;
            if (process.env.MSG91_TEMPLATE_ID) {
                // If template ID is provided (MSG91 Flow API)
                res = await fetch('https://control.msg91.com/api/v5/flow/', {
                    method: 'POST',
                    headers: {
                        'authkey': process.env.MSG91_AUTH_KEY,
                        'content-type': 'application/json',
                    },
                    body: JSON.stringify({
                        template_id: process.env.MSG91_TEMPLATE_ID,
                        mobiles: formattedPhone,
                    }),
                });
            } else {
                // MSG91 direct message API
                res = await fetch('https://control.msg91.com/api/v5/flow/', {
                    method: 'POST',
                    headers: {
                        'authkey': process.env.MSG91_AUTH_KEY,
                        'content-type': 'application/json',
                    },
                    body: JSON.stringify({
                        mobiles: formattedPhone,
                        message: message,
                    }),
                });
            }
            const data = await res.json();
            console.log(`✅ [MSG91] Response:`, data);
            return { success: true, provider: 'msg91', data };
        } catch (err) {
            console.error('❌ [MSG91 Error]:', err.message);
        }
    }

    // 3. Twilio (WhatsApp or SMS)
    if (gateway === 'twilio' && process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
        try {
            const accountSid = process.env.TWILIO_ACCOUNT_SID;
            const authToken = process.env.TWILIO_AUTH_TOKEN;
            const fromNumber = process.env.TWILIO_PHONE_NUMBER || 'whatsapp:+14155238886';
            const toNumber = fromNumber.startsWith('whatsapp:') ? `whatsapp:+${formattedPhone}` : `+${formattedPhone}`;

            const params = new URLSearchParams();
            params.append('To', toNumber);
            params.append('From', fromNumber);
            params.append('Body', message);

            const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`, {
                method: 'POST',
                headers: {
                    'Authorization': 'Basic ' + Buffer.from(`${accountSid}:${authToken}`).toString('base64'),
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: params.toString(),
            });
            const data = await res.json();
            console.log(`✅ [Twilio] Dispatched:`, data.sid || data.message);
            return { success: true, provider: 'twilio', data };
        } catch (err) {
            console.error('❌ [Twilio Error]:', err.message);
        }
    }

    // Default: Development Simulation
    return { success: true, provider: 'dev_preview', message: 'Logged in console' };
};

/**
 * Dispatches Rich HTML Booking Confirmation Email
 */
const sendBookingEmail = async ({ toEmail, toName, isForAdmin = false, bookingDetails }) => {
    const smtpHost = process.env.SMTP_HOST;
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;

    const {
        bookingId = 'BK_DEMO',
        spaceName = 'Studio Space',
        studioName = 'The Platform — Kothrud',
        date = 'Upcoming',
        timeSlot = '09:00 AM - 03:00 PM',
        amount = 6999,
        customerName = 'Resident',
        customerPhone = '+91 81493 01031',
        customerEmail = 'user@example.com',
    } = bookingDetails;

    const formattedAmount = `₹${Number(amount).toLocaleString('en-IN')}`;

    console.log(`\n======================================================`);
    console.log(`📧 [EMAIL NOTIFICATION - ${isForAdmin ? 'ADMIN ALERT' : 'CUSTOMER CONFIRMATION'}]`);
    console.log(`To: ${toEmail} (${toName})`);
    console.log(`Subject: ${isForAdmin ? `🚨 New Booking: ${customerName} - ${studioName}` : `🎉 Booking Confirmed! The Platform (${spaceName})`}`);
    console.log(`======================================================\n`);

    if (!smtpHost || !smtpUser || !smtpPass) {
        console.log(`ℹ️ [Email Notice] SMTP credentials not set in .env. Email details printed above for development.`);
        return { success: true, devMode: true };
    }

    try {
        const transporter = nodemailer.createTransport({
            host: smtpHost,
            port: Number(process.env.SMTP_PORT) || 587,
            secure: false,
            auth: { user: smtpUser, pass: smtpPass },
        });

        const subject = isForAdmin
            ? `🚨 New Booking Alert: ${customerName} (${formattedAmount}) - ${studioName}`
            : `🎉 Booking Confirmed: ${spaceName} at ${studioName}`;

        const htmlContent = isForAdmin
            ? `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; background: #0b1329; color: #ffffff; border-radius: 14px; overflow: hidden; border: 1px solid #1e293b;">
                <div style="background: linear-gradient(135deg, #0284c7, #0f172a); padding: 28px 24px;">
                    <div style="font-size: 13px; font-weight: 700; color: #7dd3fc; text-transform: uppercase; letter-spacing: 1px;">Admin Control Alert</div>
                    <h1 style="margin: 8px 0 0 0; font-size: 24px; font-weight: 800; color: #ffffff;">🚨 New Studio Booking Received!</h1>
                </div>
                <div style="padding: 24px;">
                    <div style="background: rgba(255, 255, 255, 0.05); border-radius: 10px; padding: 18px; margin-bottom: 20px;">
                        <h3 style="margin: 0 0 12px 0; color: #38bdf8; font-size: 16px;">Customer Details:</h3>
                        <p style="margin: 4px 0; font-size: 14px;"><strong>Name:</strong> ${customerName}</p>
                        <p style="margin: 4px 0; font-size: 14px;"><strong>Phone:</strong> <a href="tel:${customerPhone}" style="color: #38bdf8; text-decoration: none;">${customerPhone}</a></p>
                        <p style="margin: 4px 0; font-size: 14px;"><strong>Email:</strong> ${customerEmail}</p>
                    </div>
                    <div style="background: rgba(255, 255, 255, 0.05); border-radius: 10px; padding: 18px;">
                        <h3 style="margin: 0 0 12px 0; color: #38bdf8; font-size: 16px;">Reservation Summary:</h3>
                        <p style="margin: 4px 0; font-size: 14px;"><strong>Location:</strong> ${studioName}</p>
                        <p style="margin: 4px 0; font-size: 14px;"><strong>Space:</strong> ${spaceName}</p>
                        <p style="margin: 4px 0; font-size: 14px;"><strong>Date:</strong> ${date}</p>
                        <p style="margin: 4px 0; font-size: 14px;"><strong>Slot:</strong> ${timeSlot}</p>
                        <p style="margin: 4px 0; font-size: 14px;"><strong>Total Paid:</strong> <span style="color: #22c55e; font-weight: 800; font-size: 16px;">${formattedAmount}</span> (Paid via Razorpay)</p>
                        <p style="margin: 4px 0; font-size: 12px; color: #94a3b8;"><strong>Booking Ref:</strong> ${bookingId}</p>
                    </div>
                </div>
            </div>`
            : `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; color: #0f172a; border-radius: 14px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 10px 25px rgba(0,0,0,0.05);">
                <div style="background: #0b1329; padding: 32px 24px; text-align: center;">
                    <div style="display: inline-block; background: #0284c7; color: #ffffff; width: 44px; height: 44px; border-radius: 10px; line-height: 44px; font-weight: 800; font-size: 18px;">TP</div>
                    <h1 style="color: #ffffff; margin: 16px 0 6px 0; font-size: 24px; font-weight: 800;">Your Studio is Booked!</h1>
                    <p style="color: #94a3b8; margin: 0; font-size: 14px;">We are excited to host your session, ${customerName}!</p>
                </div>
                <div style="padding: 24px;">
                    <div style="background: #f8fafc; border-radius: 10px; padding: 20px; border-left: 4px solid #0284c7; margin-bottom: 20px;">
                        <div style="font-size: 12px; font-weight: 700; color: #64748b; text-transform: uppercase;">Confirmed Booking</div>
                        <h2 style="margin: 4px 0 12px 0; font-size: 18px; color: #0f172a;">${spaceName}</h2>
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; font-size: 14px;">
                            <div><strong>Studio:</strong> ${studioName}</div>
                            <div><strong>Date:</strong> ${date}</div>
                            <div><strong>Slot:</strong> ${timeSlot}</div>
                            <div><strong>Amount Paid:</strong> <span style="color: #16a34a; font-weight: 700;">${formattedAmount}</span></div>
                        </div>
                    </div>
                    <div style="background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 12px 16px; font-size: 13px; color: #1e40af; margin-bottom: 20px;">
                        💡 <strong>Studio Access Tip:</strong> Please arrive 10 minutes prior to your slot time. Our studio staff will assist you with lights, mics, and setup.
                    </div>
                    <div style="font-size: 12px; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 16px;">
                        Booking Reference: <strong>${bookingId}</strong><br />
                        Questions? Call us at <a href="tel:+918149301031" style="color: #0284c7; text-decoration: none;">+91 81493 01031</a> or email <a href="mailto:hello@theplatform.studio" style="color: #0284c7; text-decoration: none;">hello@theplatform.studio</a>
                    </div>
                </div>
            </div>`;

        await transporter.sendMail({
            from: process.env.SMTP_FROM || `"The Platform Studio" <${smtpUser}>`,
            to: toEmail,
            subject: subject,
            html: htmlContent,
        });

        console.log(`✅ [Email Sent] Successfully delivered to ${toEmail}`);
        return { success: true };
    } catch (err) {
        console.error('❌ [Email Dispatch Error]:', err.message);
        return { success: false, error: err.message };
    }
};

/**
 * Main Trigger Function called after successful booking payment
 */
const notifyBookingSuccess = async (bookingDetails) => {
    try {
        const {
            customerName = 'Resident',
            customerPhone,
            customerEmail,
            studioName = 'The Platform',
            spaceName = 'Studio Space',
            date = 'Today',
            timeSlot = 'Confirmed Slot',
            amount = 0,
            bookingId = 'BK_REF',
        } = bookingDetails;

        const adminPhone = process.env.ADMIN_NOTIFICATION_PHONE || '7058382210';
        const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL || 'theplatformpune@gmail.com';
        const formattedAmount = `₹${Number(amount).toLocaleString('en-IN')}`;

        // 1. Short, punchy instant alert for CUSTOMER:
        const customerSMS = `Hi ${customerName}! Your booking for ${spaceName} at ${studioName} on ${date} (${timeSlot}) is CONFIRMED. Paid: ${formattedAmount}. Ref: ${bookingId}. See you at the studio! - The Platform`;

        // 2. Short, punchy instant alert for ADMIN:
        const adminSMS = `🚨 NEW BOOKING ALERT: ${customerName} (${customerPhone}) booked ${spaceName} at ${studioName} for ${date} (${timeSlot}). Paid: ${formattedAmount}. Ref: ${bookingId}. - The Platform CRM`;

        // Parallel dispatch
        await Promise.allSettled([
            // SMS / WhatsApp to Customer
            customerPhone ? sendSMSOrWhatsApp({ recipientPhone: customerPhone, message: customerSMS, type: 'customer' }) : Promise.resolve(),
            // SMS / WhatsApp to Admin
            sendSMSOrWhatsApp({ recipientPhone: adminPhone, message: adminSMS, type: 'admin' }),
            // Email to Customer
            customerEmail ? sendBookingEmail({ toEmail: customerEmail, toName: customerName, isForAdmin: false, bookingDetails }) : Promise.resolve(),
            // Email to Admin
            sendBookingEmail({ toEmail: adminEmail, toName: 'Studio Admin', isForAdmin: true, bookingDetails }),
        ]);

        console.log(`🎉 All booking notifications processed for booking ${bookingId}`);
    } catch (error) {
        console.error('⚠️ [Notification Service Exception]:', error.message);
    }
};

module.exports = {
    notifyBookingSuccess,
    sendSMSOrWhatsApp,
    sendBookingEmail,
};
