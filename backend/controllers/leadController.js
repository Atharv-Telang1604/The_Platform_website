const db = require('../config/db');
const supabase = require('../config/supabase');
const { randomUUID } = require('crypto');

global.contactLeadsFallback = global.contactLeadsFallback || [];

// GET all contact leads (admin)
exports.getLeads = async (req, res, next) => {
    try {
        const { studioId } = req.query;

        let pgRows = [];
        try {
            let sql = 'SELECT * FROM contact_leads WHERE 1=1';
            const params = [];
            if (studioId && studioId !== 'all') {
                params.push(studioId);
                sql += ` AND studio_id = $${params.length}`;
            }
            sql += ' ORDER BY created_at DESC';
            const result = await db.query(sql, params);
            if (result.rows && result.rows.length > 0) {
                pgRows = result.rows.map((l) => ({
                    id: l.id,
                    name: l.name,
                    email: l.email,
                    phone: l.phone || 'N/A',
                    studio_id: l.studio_id || 'kothrud-pune',
                    studio_name: l.studio_id === 'dp-road-pune' ? 'The Platform — DP Road' : 'The Platform — Kothrud',
                    preferred_date: l.preferred_date,
                    message: l.message || '',
                    status: l.status || 'New',
                    inquiry_date: l.created_at,
                    created_at: l.created_at,
                }));
            }
        } catch (dbErr) {
            console.warn('⚠️ DB getLeads error:', dbErr.message);
        }

        // Merge with in-memory fallback
        let memList = [...global.contactLeadsFallback];
        if (studioId && studioId !== 'all') {
            memList = memList.filter((l) => l.studio_id === studioId);
        }
        const combinedMap = new Map();
        [...pgRows, ...memList].forEach((l) => combinedMap.set(String(l.id), l));
        const leads = Array.from(combinedMap.values());

        res.status(200).json({ success: true, leads });
    } catch (error) {
        next(error);
    }
};

// POST create contact lead (public + admin manual)
exports.createLead = async (req, res, next) => {
    try {
        const { name, email, phone, studioId, preferredDate, message, notes } = req.body;

        if (!name || !phone) {
            res.status(400);
            throw new Error('Name and phone are required.');
        }

        const leadId = randomUUID();
        const studioName = studioId === 'dp-road-pune' ? 'The Platform — DP Road' : 'The Platform — Kothrud';
        const newLead = {
            id: leadId,
            name: name.trim(),
            email: email || 'N/A',
            phone: phone.trim(),
            studio_id: studioId || 'kothrud-pune',
            studio_name: studioName,
            preferred_date: preferredDate || null,
            message: message || notes || '',
            status: 'New',
            inquiry_date: new Date().toISOString(),
            created_at: new Date().toISOString(),
        };

        // Save to memory immediately
        global.contactLeadsFallback.unshift(newLead);

        // Try PostgreSQL
        try {
            await db.query(
                `INSERT INTO contact_leads (id, name, email, phone, studio_id, preferred_date, message, status)
                 VALUES ($1, $2, $3, $4, $5, $6, $7, 'New')`,
                [leadId, name.trim(), email || null, phone.trim(), studioId || 'kothrud-pune', preferredDate || null, message || notes || '']
            );
            console.log('✅ CONTACT LEAD SAVED TO DB:', leadId, name);
        } catch (dbErr) {
            console.warn('⚠️ DB createLead error:', dbErr.message);
            // Try Supabase REST
            try {
                await supabase.from('contact_leads').insert({
                    id: leadId, name: name.trim(), email: email || null, phone: phone.trim(),
                    studio_id: studioId || 'kothrud-pune', preferred_date: preferredDate || null,
                    message: message || notes || '', status: 'New',
                });
            } catch (sbErr) {
                console.warn('⚠️ Supabase createLead error:', sbErr.message);
            }
        }

        res.status(201).json({ success: true, lead: newLead });
    } catch (error) {
        next(error);
    }
};

// PATCH update lead status
exports.updateLeadStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!['New', 'Contacted', 'Closed'].includes(status)) {
            res.status(400);
            throw new Error("Status must be 'New', 'Contacted', or 'Closed'.");
        }

        // Update in memory
        const lead = global.contactLeadsFallback.find((l) => String(l.id) === String(id));
        if (lead) lead.status = status;

        // Update in DB
        try {
            await db.query('UPDATE contact_leads SET status = $1 WHERE id = $2', [status, id]);
        } catch (dbErr) {
            console.warn('⚠️ DB updateLeadStatus error:', dbErr.message);
        }

        res.status(200).json({ success: true, lead: { id, status } });
    } catch (error) {
        next(error);
    }
};

// DELETE lead
exports.deleteLead = async (req, res, next) => {
    try {
        const { id } = req.params;
        global.contactLeadsFallback = global.contactLeadsFallback.filter((l) => String(l.id) !== String(id));

        try {
            await db.query('DELETE FROM contact_leads WHERE id = $1', [id]);
        } catch (dbErr) {
            console.warn('⚠️ DB deleteLead error:', dbErr.message);
        }

        res.status(200).json({ success: true, message: 'Lead deleted.' });
    } catch (error) {
        next(error);
    }
};
