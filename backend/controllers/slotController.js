const db = require('../config/db');
const supabase = require('../config/supabase');
const { getPackageSlots } = require('../utils/pricingService');

global.adminBlockedSlots = global.adminBlockedSlots || [
    {
        id: 'block_demo_1',
        spaceId: 'space_podcast',
        studioId: 'kothrud-pune',
        date: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
        startTime: '13:00',
        endTime: '17:00',
        reason: 'Brand Video Shoot Event',
    },
];

const checkSlotAvailabilityInternal = async (spaceId, requestedStart, requestedEnd, studioId) => {
    const start = new Date(requestedStart);
    const end = new Date(requestedEnd);
    const dateStr = start.toISOString().split('T')[0];

    // 1. Check Admin Blocked Slots (Direct PG Query + Fallback)
    try {
        const pgBlocked = await db.query(
            `SELECT * FROM blocked_slots WHERE date = $1`,
            [dateStr]
        );

        if (pgBlocked.rows && pgBlocked.rows.length > 0) {
            const isBlocked = pgBlocked.rows.some((block) => {
                if (block.space_id && block.space_id !== spaceId && block.space_id !== 'all') return false;
                if (block.studio_id && studioId && block.studio_id !== studioId) return false;
                if (block.start_time && block.end_time) {
                    const blockStart = new Date(`${dateStr}T${block.start_time}:00`);
                    const blockEnd = new Date(`${dateStr}T${block.end_time}:00`);
                    return start < blockEnd && end > blockStart;
                }
                return true;
            });
            if (isBlocked) return false;
        }
    } catch {}

    const isBlockedByAdmin = (global.adminBlockedSlots || []).some((block) => {
        if (block.spaceId && block.spaceId !== spaceId && block.spaceId !== 'all') return false;
        if (block.studioId && studioId && block.studioId !== studioId) return false;
        if (block.date && block.date !== dateStr) return false;

        if (block.startTime && block.endTime) {
            const blockStart = new Date(`${dateStr}T${block.startTime}:00`);
            const blockEnd = new Date(`${dateStr}T${block.endTime}:00`);
            return start < blockEnd && end > blockStart;
        }
        return true;
    });

    if (isBlockedByAdmin) return false;

    // 2. Check Existing Bookings Overlap
    try {
        const conflicts = await db.query(
            `SELECT id FROM bookings
             WHERE (space_id = $1 OR space_id IS NULL OR studio_id = $4)
               AND payment_status IN ('Paid', 'Pending', 'Confirmed')
               AND is_cancelled = false
               AND start_time < $2
               AND end_time > $3`,
            [spaceId, end.toISOString(), start.toISOString(), studioId || 'kothrud-pune']
        );
        if (conflicts.rows && conflicts.rows.length > 0) return false;
    } catch {}

    const isBookedInMemory = (global.adminBookingsFallback || []).some((b) => {
        if (b.is_cancelled || b.approval_status === 'Rejected') return false;
        if (b.studio_id && studioId && b.studio_id !== studioId) return false;
        const bStart = new Date(b.start_time);
        const bEnd = new Date(b.end_time);
        return start < bEnd && end > bStart;
    });

    if (isBookedInMemory) return false;

    return true;
};

exports.getAvailableSlotsByDate = async (req, res, next) => {
    try {
        const { spaceId, date, studioId } = req.query;

        if (!spaceId || !date) {
            res.status(400);
            throw new Error('Missing mandatory parameters: spaceId and date.');
        }

        const startOfDay = new Date(`${date}T09:00:00`);
        const endOfDay = new Date(`${date}T23:00:00`);
        const generatedSlots = [];
        let currentPointer = new Date(startOfDay);

        while (currentPointer < endOfDay) {
            const nextSlotEnd = new Date(currentPointer.getTime() + 60 * 60 * 1000);

            const available = await checkSlotAvailabilityInternal(
                spaceId,
                currentPointer,
                nextSlotEnd,
                studioId
            );

            generatedSlots.push({
                startTime: currentPointer.toISOString(),
                endTime: nextSlotEnd.toISOString(),
                available,
            });

            currentPointer = new Date(nextSlotEnd.getTime());
        }

        const packages = getPackageSlots(date);
        const packagesWithAvailability = await Promise.all(
            packages.map(async (pkg) => ({
                ...pkg,
                available: await checkSlotAvailabilityInternal(spaceId, pkg.startTime, pkg.endTime, studioId),
            }))
        );

        res.status(200).json({
            success: true,
            spaceId,
            date,
            bufferMinutes: 30,
            slots: generatedSlots,
            packages: packagesWithAvailability,
        });
    } catch (error) {
        next(error);
    }
};

exports.getBlockedSlots = async (req, res) => {
    const { studioId } = req.query;
    try {
        let sql = 'SELECT * FROM blocked_slots';
        const params = [];
        if (studioId && studioId !== 'all') {
            params.push(studioId);
            sql += ` WHERE studio_id = $1`;
        }
        sql += ' ORDER BY created_at DESC';

        const result = await db.query(sql, params);
        if (result.rows && result.rows.length > 0) {
            const blockedSlots = result.rows.map((b) => ({
                id: b.id,
                spaceId: b.space_id,
                studioId: b.studio_id,
                date: b.date,
                startTime: b.start_time,
                endTime: b.end_time,
                reason: b.reason,
                createdAt: b.created_at,
            }));
            return res.status(200).json({ success: true, blockedSlots });
        }
    } catch (dbErr) {
        console.warn('⚠️ Direct PG getBlockedSlots fallback:', dbErr.message);
    }

    // Fallback: filter in-memory by studioId
    let fallback = global.adminBlockedSlots || [];
    if (studioId && studioId !== 'all') {
        fallback = fallback.filter((b) => !b.studioId || b.studioId === studioId);
    }
    res.status(200).json({ success: true, blockedSlots: fallback });
};

exports.createBlockedSlot = async (req, res, next) => {
    try {
        const { spaceId, studioId, date, startTime, endTime, reason } = req.body;
        if (!date) {
            res.status(400);
            throw new Error('Date is required to block studio availability.');
        }

        const blockId = `block_${Date.now()}`;
        const newBlock = {
            id: blockId,
            spaceId: spaceId || 'all',
            studioId: studioId || 'kothrud-pune',
            date,
            startTime: startTime || '09:00',
            endTime: endTime || '23:00',
            reason: reason || 'Studio Event / Maintenance',
            created_at: new Date().toISOString(),
        };

        global.adminBlockedSlots.unshift(newBlock);

        try {
            await db.query(
                `INSERT INTO blocked_slots (id, studio_id, space_id, date, start_time, end_time, reason)
                 VALUES ($1, $2, $3, $4, $5, $6, $7)`,
                [blockId, studioId || 'kothrud-pune', spaceId || 'all', date, startTime || '09:00', endTime || '23:00', reason || 'Studio Event / Maintenance']
            );
            console.log('✅ BLOCKED SLOT SAVED TO POSTGRESQL DB:', blockId);
        } catch (dbErr) {
            console.warn('⚠️ Direct PG createBlockedSlot error:', dbErr.message);
        }

        res.status(201).json({ success: true, blockedSlot: newBlock });
    } catch (error) {
        next(error);
    }
};

exports.deleteBlockedSlot = async (req, res) => {
    const { id } = req.params;
    global.adminBlockedSlots = (global.adminBlockedSlots || []).filter((b) => b.id !== id);

    try {
        await db.query('DELETE FROM blocked_slots WHERE id = $1', [id]);
    } catch {}

    res.status(200).json({ success: true, message: 'Blocked date/slot unblocked successfully.' });
};

exports.checkSlotAvailabilityInternal = checkSlotAvailabilityInternal;
