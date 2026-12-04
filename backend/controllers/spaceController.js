const db = require('../config/db');
const supabase = require('../config/supabase');
const { mapSpace } = require('../utils/mappers');

// In-memory fallback space list with Coworking Desk set to Rs 1 for live testing
global.spacesFallback = global.spacesFallback || [
    {
        id: 'space_performance',
        studio_id: 'kothrud-pune',
        name: 'Performance Setup',
        tagline: 'Stage lighting. High-fidelity audio.',
        description: 'Full performance and live recording stage with multi-cam setup, sound engineer, and stage lighting.',
        base_price_per_hour: 1166,
        price: 6999,
        original_price: 10000,
        duration: '6 Hours',
        capacity: 15,
        amenities: ['Stage Lighting', 'Multi-Track Audio', '4K Video', 'Engineer Support'],
        images: ['https://images.unsplash.com/photo-1516321497487-e288fb19713f?w=800'],
        is_active: true,
    },
    {
        id: 'space_podcast',
        studio_id: 'kothrud-pune',
        name: 'Podcast Studio',
        tagline: '4K visuals. Broadcast audio.',
        description: 'Professional podcast studio with Shure SM7B mics, Sony FX3 cameras, acoustic treatment, and live streaming setup.',
        base_price_per_hour: 1166,
        price: 6999,
        original_price: 10000,
        duration: '6 Hours',
        capacity: 6,
        amenities: ['4x Shure SM7B Mics', 'Sony FX3 Cameras', 'Acoustic Treatment', 'Live Streaming'],
        images: ['https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=800'],
        is_active: true,
    },
    {
        id: 'space_coworking',
        studio_id: 'kothrud-pune',
        name: 'Coworking Desk',
        tagline: 'Create. Connect. Collaborate.',
        description: 'Open creative coworking space with high-speed fiber, ergonomic desks, and a vibrant creator community.',
        base_price_per_hour: 499,
        price: 999,
        original_price: 2000,
        duration: '2 Hours',
        capacity: 20,
        amenities: ['High-Speed WiFi', 'Ergonomic Desks', 'Coffee Bar', 'Meeting Pods'],
        images: ['https://images.unsplash.com/photo-1497366216548-37526070297c?w=800'],
        is_active: true,
    },
    {
        id: 'space_meeting',
        studio_id: 'kothrud-pune',
        name: 'Meeting Room',
        tagline: 'Ideas deserve a stage.',
        description: 'Private meeting room with 4K display, video conferencing, whiteboard, and premium seating for up to 8 guests.',
        base_price_per_hour: 750,
        price: 1499,
        original_price: 3000,
        duration: '2 Hours',
        capacity: 8,
        amenities: ['4K Display', 'Video Conferencing', 'Whiteboard', 'Climate Control'],
        images: ['https://images.unsplash.com/photo-1431540015161-0bf868a2d407?w=800'],
        is_active: true,
    },
    // DP Road Rental Slots & Spaces
    {
        id: 'dp_morning_slot',
        studio_id: 'dp-road-pune',
        name: 'Morning / Day Slot',
        tagline: '9:00 AM – 3:00 PM (6 Hours) · Weekdays ₹18,000 | Weekends ₹20,000',
        description: 'Applicable across all event, workshop & shoot formats on DP Road. Includes 24×12ft stage, basic sound (2 speakers + 2 mics), 200 chairs, green room & ambient lights.',
        base_price_per_hour: 3000,
        price: 18000,
        original_price: 20000,
        duration: '6 Hours (9:00 AM – 3:00 PM)',
        capacity: 230,
        amenities: ['24×12ft Stage', '2 Speakers + 2 Mics', '200 Armless Chairs', 'Green Room', 'Ambient Lighting', 'Housekeeping'],
        images: ['https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800'],
        is_active: true,
    },
    {
        id: 'dp_evening_slot',
        studio_id: 'dp-road-pune',
        name: 'Evening Slot',
        tagline: '4:00 PM – 10:00 PM (6 Hours) · Weekdays ₹18,000 | Weekends ₹20,000',
        description: 'Prime evening slot for performances, live acts, plays & gatherings. Note: Strict 9:45 PM sound cutoff.',
        base_price_per_hour: 3000,
        price: 18000,
        original_price: 20000,
        duration: '6 Hours (4:00 PM – 10:00 PM)',
        capacity: 230,
        amenities: ['24×12ft Stage', '2 Speakers + 2 Mics', '200 Armless Chairs', 'Green Room', 'Ambient Lighting', 'Housekeeping'],
        images: ['https://images.unsplash.com/photo-1516321497487-e288fb19713f?w=800'],
        is_active: true,
    },
    {
        id: 'dp_early_morning',
        studio_id: 'dp-road-pune',
        name: 'Early Morning Slot',
        tagline: '5:00 AM – 8:00 AM (3 Hours) · Discounted Rate On Request',
        description: 'Wellness, Riyaz & Dawn Shoots. Contact management for availability & custom quote.',
        base_price_per_hour: 2666,
        price: 0,
        original_price: 0,
        duration: '3 Hours (5:00 AM – 8:00 AM)',
        capacity: 100,
        amenities: ['Natural Ambient Light', 'Green Room', 'Power Outlets', 'Washrooms'],
        images: ['https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800'],
        is_active: true,
    },
    {
        id: 'dp_terrace_venue',
        studio_id: 'dp-road-pune',
        name: 'Open Terrace Venue',
        tagline: 'Rooftop sundowners and open-air gatherings',
        description: 'Rooftop open-air venue for sundown events, private parties, and outdoor screenings. Up to 80 guests.',
        base_price_per_hour: 1875,
        price: 15000,
        original_price: 20000,
        duration: 'Full Day',
        capacity: 80,
        amenities: ['Open Sky Views', 'Ambient Fairy Lights', 'Bar Counter', 'Weather Canopy', 'Sound System'],
        images: ['https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=800'],
        is_active: true,
    },
    {
        id: 'dp_photo_studio',
        studio_id: 'dp-road-pune',
        name: 'Photography & Shoot Studio',
        tagline: 'Cyclorama infinity wall and lighting grid',
        description: 'Fully equipped photo & video shoot studio with motorized backdrops, Godox flash heads, and dressing area.',
        base_price_per_hour: 1250,
        price: 5000,
        original_price: 8000,
        duration: '4 Hours',
        capacity: 10,
        amenities: ['Cyclorama Wall', 'Godox Lighting Grid', 'Motorized Backdrops', 'Makeup & Vanity Room'],
        images: ['https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?w=800'],
        is_active: true,
    },
];

exports.getAllSpaces = async (req, res, next) => {
    try {
        const { studioId } = req.query;

        try {
            let query = 'SELECT * FROM spaces WHERE is_active = true';
            const params = [];
            if (studioId && studioId !== 'all') {
                query += ' AND studio_id = $1';
                params.push(studioId);
            }
            query += ' ORDER BY created_at ASC';

            const result = await db.query(query, params);
            if (result.rows && result.rows.length > 0) {
                const spaces = result.rows.map(mapSpace);
                return res.status(200).json({ spaces });
            }
        } catch (dbErr) {
            console.warn('⚠️ Direct PG getAllSpaces fallback:', dbErr.message);
        }

        try {
            let sbQuery = supabase
                .from('spaces')
                .select('*')
                .eq('is_active', true);

            if (studioId && studioId !== 'all') {
                sbQuery = sbQuery.eq('studio_id', studioId);
            }
            sbQuery = sbQuery.order('created_at', { ascending: true });

            const { data, error } = await sbQuery;

            if (!error && data && data.length > 0) {
                return res.status(200).json({ spaces: data.map(mapSpace) });
            }
        } catch {}

        let fallbackList = global.spacesFallback;
        if (studioId && studioId !== 'all') {
            fallbackList = fallbackList.filter((s) => (s.studio_id || 'kothrud-pune') === studioId);
        }

        const spaces = fallbackList.map((s) => ({
            id: s.id,
            studioId: s.studio_id || 'kothrud-pune',
            name: s.name,
            tagline: s.tagline,
            description: s.description,
            basePricePerHour: s.base_price_per_hour,
            price: s.price,
            originalPrice: s.original_price,
            duration: s.duration,
            capacity: s.capacity,
            amenities: s.amenities,
            images: s.images,
            isActive: s.is_active,
        }));

        res.status(200).json({ spaces });
    } catch (error) {
        next(error);
    }
};

exports.getSpaceById = async (req, res, next) => {
    try {
        const { id } = req.params;

        try {
            const result = await db.query('SELECT * FROM spaces WHERE id = $1 LIMIT 1', [id]);
            if (result.rows && result.rows.length > 0) {
                return res.status(200).json({ space: mapSpace(result.rows[0]) });
            }
        } catch (dbErr) {
            console.warn('⚠️ Direct PG getSpaceById fallback:', dbErr.message);
        }

        const found = global.spacesFallback.find((s) => s.id === id) || global.spacesFallback[0];
        res.status(200).json({
            space: {
                id: found.id,
                name: found.name,
                tagline: found.tagline,
                description: found.description,
                basePricePerHour: found.base_price_per_hour,
                price: found.price,
                originalPrice: found.original_price,
                duration: found.duration,
                capacity: found.capacity,
                amenities: found.amenities,
                images: found.images,
                isActive: found.is_active,
            },
        });
    } catch (error) {
        next(error);
    }
};

exports.createSpace = async (req, res, next) => {
    try {
        const {
            name,
            description,
            tagline,
            basePricePerHour,
            price,
            originalPrice,
            duration,
            capacity,
            amenities,
            images,
        } = req.body;

        const newId = `space_${Date.now()}`;

        try {
            const insertRes = await db.query(
                `INSERT INTO spaces
                 (id, name, tagline, description, base_price_per_hour, price, original_price, duration, capacity, amenities, images, is_active)
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, true)
                 RETURNING *`,
                [
                    newId,
                    name,
                    tagline || 'Creative Studio Space',
                    description || 'Professional workspace',
                    basePricePerHour || 1000,
                    price || 6999,
                    originalPrice || 10000,
                    duration || '6 Hours',
                    capacity || 6,
                    amenities || [],
                    images || ['https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=800'],
                ]
            );

            if (insertRes.rows && insertRes.rows.length > 0) {
                console.log('✅ SPACE CREATED IN POSTGRESQL DB:', insertRes.rows[0].name);
                return res.status(201).json({ success: true, space: mapSpace(insertRes.rows[0]) });
            }
        } catch (dbErr) {
            console.warn('⚠️ Direct PG createSpace fallback:', dbErr.message);
        }

        const newSpace = {
            id: newId,
            name,
            tagline: tagline || 'Creative Studio Space',
            description: description || 'Professional workspace',
            base_price_per_hour: basePricePerHour || 1000,
            price: price || 6999,
            original_price: originalPrice || 10000,
            duration: duration || '6 Hours',
            capacity: capacity || 6,
            amenities: amenities || [],
            images: images || ['https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=800'],
            is_active: true,
        };

        global.spacesFallback.push(newSpace);

        res.status(201).json({ success: true, space: newSpace });
    } catch (error) {
        next(error);
    }
};

exports.updateSpacePricing = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { price, originalPrice, duration, name } = req.body;

        const target = global.spacesFallback.find((s) => s.id === id || s.name === name);
        if (target) {
            if (price !== undefined) target.price = Number(price);
            if (originalPrice !== undefined) target.original_price = Number(originalPrice);
            if (duration) target.duration = duration;
        }

        try {
            await db.query(
                `UPDATE spaces
                 SET price = COALESCE($1, price),
                     original_price = COALESCE($2, original_price),
                     duration = COALESCE($3, duration),
                     updated_at = NOW()
                 WHERE id = $4 OR name = $5`,
                [price ? Number(price) : null, originalPrice ? Number(originalPrice) : null, duration || null, id, name || id]
            );
            console.log('✅ SPACE PRICING UPDATED IN POSTGRESQL DB FOR:', id);
        } catch (dbErr) {
            console.warn('⚠️ Direct PG updateSpacePricing error:', dbErr.message);
        }

        try {
            await supabase
                .from('spaces')
                .update({
                    price: price ? Number(price) : undefined,
                    original_price: originalPrice ? Number(originalPrice) : undefined,
                    duration: duration || undefined,
                    updated_at: new Date().toISOString(),
                })
                .eq('id', id);
        } catch {}

        res.status(200).json({ success: true, message: 'Space pricing updated successfully', space: target });
    } catch (error) {
        next(error);
    }
};
