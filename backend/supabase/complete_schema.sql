-- ══════════════════════════════════════════════════════════════════════════════
-- THE PLATFORM STUDIO — COMPLETE SUPABASE POSTGRESQL SCHEMA
-- Execute this entire file in your Supabase SQL Editor (Dashboard → SQL → New query)
-- ══════════════════════════════════════════════════════════════════════════════

-- 1. STUDIOS TABLE (Multi-city expansion)
CREATE TABLE IF NOT EXISTS studios (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    city TEXT NOT NULL,
    address TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Coming Soon', 'Maintenance')),
    phone TEXT DEFAULT '+91 81493 01031',
    email TEXT DEFAULT 'hello@theplatform.studio',
    image TEXT DEFAULT '',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seed Default Studios
INSERT INTO studios (id, name, city, address, status, phone, email, image)
SELECT * FROM (VALUES
    ('kothrud-pune', 'The Platform — Kothrud', 'Pune', 'Karve Road, Kothrud, Pune, Maharashtra 411038', 'Active', '+91 81493 01031', 'hello@theplatform.studio', 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=800'),
    ('baner-pune', 'The Platform — Baner', 'Pune', 'High Street, Baner, Pune, Maharashtra 411045', 'Active', '+91 81493 01032', 'hello@theplatform.studio', 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800'),
    ('indiranagar-bengaluru', 'The Platform — Indiranagar', 'Bengaluru', '100ft Road, Indiranagar, Bengaluru, Karnataka 560038', 'Active', '+91 81493 01033', 'hello@theplatform.studio', 'https://images.unsplash.com/photo-1431540015161-0bf868a2d407?w=800'),
    ('bandra-mumbai', 'The Platform — Bandra', 'Mumbai', 'Linking Road, Bandra West, Mumbai, Maharashtra 400050', 'Active', '+91 81493 01034', 'hello@theplatform.studio', 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800')
) AS v(id, name, city, address, status, phone, email, image)
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    address = EXCLUDED.address;

-- 2. USERS TABLE (Accounts, Signups & Google Login)
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY DEFAULT ('usr_' || gen_random_uuid()),
    name TEXT NOT NULL DEFAULT 'Creative Resident',
    email TEXT UNIQUE,
    phone TEXT UNIQUE,
    google_id TEXT UNIQUE,
    firebase_uid TEXT UNIQUE,
    role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    profile_picture TEXT DEFAULT '',
    billing_details JSONB DEFAULT '{"city":"Pune","state":"Maharashtra"}'::jsonb,
    is_verified BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);

-- 3. SPACES TABLE (Studio units, offerings & rate packages)
CREATE TABLE IF NOT EXISTS spaces (
    id TEXT PRIMARY KEY,
    studio_id TEXT DEFAULT 'kothrud-pune' REFERENCES studios(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    tagline TEXT DEFAULT '4K visuals. Broadcast audio.',
    description TEXT NOT NULL,
    price NUMERIC(10, 2) NOT NULL DEFAULT 6999,
    original_price NUMERIC(10, 2) DEFAULT 10000,
    duration TEXT NOT NULL DEFAULT '6 Hours',
    base_price_per_hour NUMERIC(10, 2) DEFAULT 1166,
    buffer_time_minutes INTEGER DEFAULT 30,
    capacity INTEGER DEFAULT 8,
    amenities TEXT[] DEFAULT '{}',
    images TEXT[] DEFAULT '{}',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seed Core Spaces & Offer Rates
INSERT INTO spaces (id, studio_id, name, tagline, description, price, original_price, duration, base_price_per_hour, capacity, amenities, images)
SELECT * FROM (VALUES
    (
        'space_performance',
        'kothrud-pune',
        'Performance Setup',
        'Stage lighting. High-fidelity audio.',
        'Full performance stage with stage lighting, multi-track audio recording, 4K camera setup, and sound engineer support.',
        6999, 10000, '6 Hours', 1166, 15,
        ARRAY['Stage Lighting', 'Multi-Track Audio', '4K Video', 'Engineer Support', 'Green Room'],
        ARRAY['https://images.unsplash.com/photo-1516321497487-e288fb19713f?w=800']
    ),
    (
        'space_podcast',
        'kothrud-pune',
        'Podcast Studio',
        '4K visuals. Broadcast audio.',
        'Professional podcast studio with 4x Shure SM7B mics, Sony FX3 4K cameras, acoustic treatment, and live streaming gear.',
        6999, 10000, '6 Hours', 1166, 6,
        ARRAY['4x Shure SM7B Mics', 'Sony FX3 Cameras', 'Acoustic Treatment', 'Live Streaming', 'Sound Engineer'],
        ARRAY['https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=800']
    ),
    (
        'space_coworking',
        'kothrud-pune',
        'Coworking Desk',
        'Create. Connect. Collaborate.',
        'Open creative coworking space with ultra-fast fiber WiFi, ergonomic desk, power backup, and unlimited beverages.',
        999, 10000, '2 Hours', 500, 20,
        ARRAY['High-Speed WiFi', 'Ergonomic Desks', 'Coffee Bar', 'Meeting Pods', 'Power Backup'],
        ARRAY['https://images.unsplash.com/photo-1497366216548-37526070297c?w=800']
    ),
    (
        'space_meeting',
        'kothrud-pune',
        'Meeting Room',
        'Ideas deserve a stage.',
        'Private meeting room with 4K presentation screen, high-definition video conferencing, whiteboard, and seating up to 8.',
        1499, 3000, '2 Hours', 750, 8,
        ARRAY['4K Display', 'Video Conferencing', 'Whiteboard', 'Climate Control', 'Premium Seating'],
        ARRAY['https://images.unsplash.com/photo-1431540015161-0bf868a2d407?w=800']
    )
) AS v(id, studio_id, name, tagline, description, price, original_price, duration, base_price_per_hour, capacity, amenities, images)
ON CONFLICT (id) DO UPDATE SET
    price = EXCLUDED.price,
    original_price = EXCLUDED.original_price,
    duration = EXCLUDED.duration;

-- 4. BOOKINGS TABLE (Reservations & Payment Records)
CREATE TABLE IF NOT EXISTS bookings (
    id TEXT PRIMARY KEY DEFAULT ('bk_' || gen_random_uuid()),
    user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
    user_name TEXT,
    user_email TEXT,
    user_phone TEXT,
    space_id TEXT REFERENCES spaces(id) ON DELETE SET NULL,
    space_name TEXT NOT NULL,
    studio_id TEXT DEFAULT 'kothrud-pune' REFERENCES studios(id) ON DELETE SET NULL,
    studio_name TEXT DEFAULT 'The Platform — Kothrud',
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ NOT NULL,
    duration_hours NUMERIC(6, 2) NOT NULL DEFAULT 6,
    total_price NUMERIC(10, 2) NOT NULL,
    booking_type TEXT DEFAULT 'hourly',
    payment_status TEXT NOT NULL DEFAULT 'Paid'
        CHECK (payment_status IN ('Pending', 'Paid', 'Failed', 'Cancelled', 'Refunded')),
    approval_status TEXT NOT NULL DEFAULT 'Pending'
        CHECK (approval_status IN ('Pending', 'Approved', 'Rejected')),
    rejection_reason TEXT DEFAULT '',
    razorpay_order_id TEXT,
    razorpay_payment_id TEXT,
    razorpay_signature TEXT,
    order_group_id TEXT,
    notes TEXT DEFAULT '',
    is_cancelled BOOLEAN DEFAULT false,
    cancellation_reason TEXT DEFAULT '',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_space_time ON bookings(space_id, start_time, end_time, payment_status);
CREATE INDEX IF NOT EXISTS idx_bookings_studio ON bookings(studio_id);

-- 5. INVOICES TABLE (PDF Invoicing metadata)
CREATE TABLE IF NOT EXISTS invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id TEXT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    invoice_number TEXT NOT NULL UNIQUE,
    invoice_data JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_invoices_booking ON invoices(booking_id);

-- 6. BLOCKED SLOTS TABLE (Admin Date & Event Blocker)
CREATE TABLE IF NOT EXISTS blocked_slots (
    id TEXT PRIMARY KEY DEFAULT ('block_' || gen_random_uuid()),
    studio_id TEXT DEFAULT 'kothrud-pune' REFERENCES studios(id) ON DELETE CASCADE,
    space_id TEXT DEFAULT 'all',
    date DATE NOT NULL,
    start_time TEXT DEFAULT '09:00',
    end_time TEXT DEFAULT '23:00',
    reason TEXT DEFAULT 'Studio Event / Maintenance',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_blocked_date ON blocked_slots(date, studio_id);

-- 7. CONTACT LEADS TABLE (Inquiries & Customer Leads)
CREATE TABLE IF NOT EXISTS contact_leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    studio_id TEXT DEFAULT 'kothrud-pune' REFERENCES studios(id) ON DELETE SET NULL,
    preferred_date DATE,
    message TEXT,
    status TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Contacted', 'Closed')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. SITE SETTINGS TABLE (Dynamic config & admin settings)
CREATE TABLE IF NOT EXISTS site_settings (
    key TEXT PRIMARY KEY,
    value JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Auto Trigger for updated_at timestamps
CREATE OR REPLACE FUNCTION update_timestamp_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS users_updated_at ON users;
CREATE TRIGGER users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_timestamp_column();

DROP TRIGGER IF EXISTS spaces_updated_at ON spaces;
CREATE TRIGGER spaces_updated_at BEFORE UPDATE ON spaces FOR EACH ROW EXECUTE FUNCTION update_timestamp_column();

DROP TRIGGER IF EXISTS bookings_updated_at ON bookings;
CREATE TRIGGER bookings_updated_at BEFORE UPDATE ON bookings FOR EACH ROW EXECUTE FUNCTION update_timestamp_column();

-- 9. ROW LEVEL SECURITY (RLS) & PUBLIC ACCESS POLICIES
ALTER TABLE studios ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE spaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocked_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

-- Allow full access for backend service & application queries
DROP POLICY IF EXISTS "Public Read Studios" ON studios;
CREATE POLICY "Public Read Studios" ON studios FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public Read Spaces" ON spaces;
CREATE POLICY "Public Read Spaces" ON spaces FOR SELECT USING (true);

DROP POLICY IF EXISTS "Full Users Access" ON users;
CREATE POLICY "Full Users Access" ON users FOR ALL USING (true);

DROP POLICY IF EXISTS "Full Bookings Access" ON bookings;
CREATE POLICY "Full Bookings Access" ON bookings FOR ALL USING (true);

DROP POLICY IF EXISTS "Full Invoices Access" ON invoices;
CREATE POLICY "Full Invoices Access" ON invoices FOR ALL USING (true);

DROP POLICY IF EXISTS "Full Blocked Slots Access" ON blocked_slots;
CREATE POLICY "Full Blocked Slots Access" ON blocked_slots FOR ALL USING (true);

DROP POLICY IF EXISTS "Full Contact Leads Access" ON contact_leads;
CREATE POLICY "Full Contact Leads Access" ON contact_leads FOR ALL USING (true);

DROP POLICY IF EXISTS "Full Site Settings Access" ON site_settings;
CREATE POLICY "Full Site Settings Access" ON site_settings FOR ALL USING (true);
