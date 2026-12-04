// backend/utils/smsGateway.js

/**
 * Sends an OTP SMS via MSG91 Flow/OTP API
 * @param {string} mobileNumber - 10-digit phone number or formatted number
 * @param {string} otp - Generated OTP code to send
 * @returns {Promise<Object>} - Response payload from MSG91
 */
const sendSMSViaMSG91 = async (mobileNumber, otp) => {
    try {
        const authKey = process.env.MSG91_AUTH_KEY;
        const templateId = process.env.MSG91_TEMPLATE_ID;

        if (!authKey || !templateId) {
            console.warn('⚠️ [MSG91] Auth Key or Template ID missing in .env file. Skipping actual SMS dispatch.');
            return { success: false, message: 'MSG91 credentials missing.' };
        }

        // Clean number formatting (Ensures 91 country code prefix without leading '+' or spaces)
        let cleanedPhone = mobileNumber.replace(/\D/g, '');
        if (cleanedPhone.length === 10) {
            cleanedPhone = `91${cleanedPhone}`;
        }

        // MSG91 Send OTP API endpoint
        const url = `https://control.msg91.com/api/v5/otp?template_id=${templateId}&mobile=${cleanedPhone}&otp=${otp}`;

        const options = {
            method: 'POST',
            headers: {
                'accept': 'application/json',
                'content-type': 'application/json',
                'authkey': authKey
            }
        };

        const response = await fetch(url, options);
        const data = await response.json();

        if (response.ok && data.type === 'success') {
            console.log(`📱 [MSG91] OTP ${otp} successfully sent to +${cleanedPhone}`);
            return { success: true, data };
        } else {
            console.error('❌ [MSG91 Error]:', data);
            return { success: false, error: data.message || 'Failed to dispatch SMS' };
        }

    } catch (error) {
        console.error('❌ [MSG91 Exception]:', error.message);
        return { success: false, error: error.message };
    }
};

module.exports = { sendSMSViaMSG91 };