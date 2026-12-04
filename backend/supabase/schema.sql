-- The Platform — Supabase PostgreSQL Schema
-- Run this in your Supabase SQL Editor (Dashboard → SQL → New query)

-- Users
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL DEFAULT 'Creative Resident',
    email TEXT UNIQUE,
    phone TEXT UNIQUE,
    google_id TEXT UNIQUE,
    role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    profile_picture TEXT DEFAULT '',
    billing_details JSONB DEFAULT '{"city":"Pune","state":"Maharashtra"}'::jsonb,
    is_verified BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Spaces (studios & workspaces)
CREATE TABLE IF NOT EXISTS spaces (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL CHECK (name IN ('Podcast Studio', 'Coworking Area', 'Meeting Space', 'Event Setup')),
    tagline TEXT DEFAULT '4K visuals. Broadcast audio.',
    description TEXT NOT NULL,
    base_price_per_hour NUMERIC(10, 2) NOT NULL,
    half_day_price NUMERIC(10, 2),
    full_day_price NUMERIC(10, 2),
    buffer_time_minutes INTEGER DEFAULT 30,
    capacity INTEGER DEFAULT 4,
    amenities TEXT[] DEFAULT '{}',
    images TEXT[] DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Bookings
CREATE TABLE IF NOT EXISTS bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    space_id UUID NOT NULL REFERENCES spaces(id) ON DELETE CASCADE,
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ NOT NULL,
    duration_hours NUMERIC(6, 2) NOT NULL,
    total_price NUMERIC(10, 2) NOT NULL,
    payment_status TEXT NOT NULL DEFAULT 'Pending'
        CHECK (payment_status IN ('Pending', 'Paid', 'Failed', 'Cancelled', 'Refunded')),
    razorpay_order_id TEXT NOT NULL UNIQUE,
    razorpay_payment_id TEXT,
    razorpay_signature TEXT,
    is_cancelled BOOLEAN DEFAULT false,
    cancellation_reason TEXT DEFAULT '',
    rescheduled_from UUID REFERENCES bookings(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_bookings_space_time
    ON bookings (space_id, start_time, end_time, payment_status);

CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings (user_id);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS users_updated_at ON users;
CREATE TRIGGER users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS spaces_updated_at ON spaces;
CREATE TRIGGER spaces_updated_at BEFORE UPDATE ON spaces
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS bookings_updated_at ON bookings;
CREATE TRIGGER bookings_updated_at BEFORE UPDATE ON bookings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Seed default spaces (run once)
INSERT INTO spaces (name, tagline, description, base_price_per_hour, half_day_price, full_day_price, capacity, amenities, images)
SELECT * FROM (VALUES
    (
        'Podcast Studio',
        '4K visuals. Broadcast audio.',
        'Professional podcast studio with Shure SM7B mics, Sony FX3 cameras, acoustic treatment, and live streaming setup. Perfect for interviews, panels, and content creation.',
        1499, 5000, 9000, 6,
        ARRAY['4x Shure SM7B Mics', 'Sony FX3 Cameras', 'Acoustic Treatment', 'Live Streaming', 'Green Screen'],
        ARRAY['https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=800']
    ),
    (
        'Coworking Area',
        'Create. Connect. Collaborate.',
        'Open creative coworking space with high-speed fiber, ergonomic desks, and a vibrant community of creators and entrepreneurs.',
        499, 2999, 24999, 20,
        ARRAY['High-Speed WiFi', 'Ergonomic Desks', 'Coffee Bar', 'Meeting Pods', 'Printing'],
        ARRAY['https://images.unsplash.com/photo-1497366216548-37526070297c?w=800']
    ),
    (
        'Meeting Space',
        'Ideas deserve a stage.',
        'Private meeting room with 4K display, video conferencing, whiteboard, and premium seating for up to 8 guests.',
        1200, 4500, 8000, 8,
        ARRAY['4K Display', 'Video Conferencing', 'Whiteboard', 'Climate Control', 'Premium Seating'],
        ARRAY['https://images.unsplash.com/photo-1431540015161-0bf868a2d407?w=800']
    ),
    (
        'Event Setup',
        'Your vision. Our venue.',
        'Flexible event space for workshops, launches, and gatherings. Modular layout with professional AV and catering support.',
        5000, 20000, 35000, 50,
        ARRAY['Modular Layout', 'Professional AV', 'Stage Lighting', 'Catering Support', 'Green Room'],
        ARRAY['https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800']
    )
) AS v(name, tagline, description, base_price_per_hour, half_day_price, full_day_price, capacity, amenities, images)
WHERE NOT EXISTS (SELECT 1 FROM spaces LIMIT 1);
