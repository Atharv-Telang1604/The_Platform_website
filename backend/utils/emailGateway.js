const nodemailer = require('nodemailer');

const sendEmailOTP = async (email, otp) => {
    const smtpHost = process.env.SMTP_HOST;
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;

    if (!smtpHost || !smtpUser || !smtpPass) {
        if (process.env.NODE_ENV === 'development') {
            console.log(`[DEV Email OTP] Code ${otp} for ${email}`);
            return { success: true };
        }
        return { success: false, message: 'SMTP credentials missing.' };
    }

    const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: Number(process.env.SMTP_PORT) || 587,
        secure: false,
        auth: { user: smtpUser, pass: smtpPass },
    });

    await transporter.sendMail({
        from: process.env.SMTP_FROM || smtpUser,
        to: email,
        subject: 'Your Platform OTP Code',
        html: `
            <div style="font-family:sans-serif;max-width:480px;margin:0 auto;background:#000;color:#fff;padding:32px;">
                <h2 style="color:#ef4437;">THE PLATFORM</h2>
                <p>Your verification code is:</p>
                <h1 style="letter-spacing:8px;color:#ef4437;">${otp}</h1>
                <p style="color:#999;">Valid for 5 minutes. Do not share this code.</p>
            </div>
        `,
    });

    return { success: true };
};

module.exports = { sendEmailOTP };
