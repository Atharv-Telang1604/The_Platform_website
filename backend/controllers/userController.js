const db = require('../config/db');
const supabase = require('../config/supabase');
const { mapUser } = require('../utils/mappers');

exports.updateProfile = async (req, res, next) => {
    try {
        const { name, phone, profilePicture, billingDetails } = req.body;
        const userId = req.user ? req.user.id : null;

        if (!userId) {
            res.status(401);
            throw new Error('Unauthorized profile update request.');
        }

        try {
            const result = await db.query(
                `UPDATE users
                 SET name = COALESCE($1, name),
                     phone = COALESCE($2, phone),
                     profile_picture = COALESCE($3, profile_picture),
                     billing_details = COALESCE($4, billing_details),
                     updated_at = NOW()
                 WHERE id = $5
                 RETURNING *`,
                [name || null, phone || null, profilePicture || null, billingDetails ? JSON.stringify(billingDetails) : null, userId]
            );

            if (result.rows && result.rows.length > 0) {
                console.log('✅ USER PROFILE UPDATED IN POSTGRESQL DB:', userId);
                return res.status(200).json({ success: true, user: mapUser(result.rows[0]) });
            }
        } catch (dbErr) {
            console.warn('⚠️ Direct PG updateProfile error:', dbErr.message);
        }

        const updates = {};
        if (name) updates.name = name;
        if (phone) updates.phone = phone;
        if (profilePicture !== undefined) updates.profile_picture = profilePicture;
        if (billingDetails) updates.billing_details = billingDetails;

        const { data, error } = await supabase
            .from('users')
            .update(updates)
            .eq('id', userId)
            .select()
            .single();

        if (error) throw error;

        res.status(200).json({ success: true, user: mapUser(data) });
    } catch (error) {
        next(error);
    }
};

exports.getProfile = async (req, res) => {
    res.status(200).json({ success: true, user: mapUser(req.user) });
};
