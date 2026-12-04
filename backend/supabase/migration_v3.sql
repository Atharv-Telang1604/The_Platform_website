-- Migration v3: Multi-Studio Location Support & Admin Booking Approval Workflow
-- Execute this SQL query in your Supabase SQL Editor (Dashboard -> SQL -> New query)

-- 1. Create Studios Table
CREATE TABLE IF NOT EXISTS studios (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    city TEXT NOT NULL,
    address TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Coming Soon', 'Maintenance')),
    phone TEXT DEFAULT '',
    image TEXT DEFAULT '',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seed Default Studios
INSERT INTO studios (id, name, city, address, status, phone, image)
SELECT * FROM (VALUES
    ('kothrud-pune', 'The Platform — Kothrud', 'Pune', 'Karve Road, Kothrud, Pune, Maharashtra 411038', 'Active', '+91 81493 01031', 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=800'),
    ('baner-pune', 'The Platform — Baner', 'Pune', 'High Street, Baner, Pune, Maharashtra 411045', 'Active', '+91 81493 01032', 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800'),
    ('indiranagar-bengaluru', 'The Platform — Indiranagar', 'Bengaluru', '100ft Road, Indiranagar, Bengaluru, Karnataka 560038', 'Active', '+91 81493 01033', 'https://images.unsplash.com/photo-1431540015161-0bf868a2d407?w=800'),
    ('bandra-mumbai', 'The Platform — Bandra', 'Mumbai', 'Linking Road, Bandra West, Mumbai, Maharashtra 400050', 'Active', '+91 81493 01034', 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800')
) AS v(id, name, city, address, status, phone, image)
ON CONFLICT (id) DO NOTHING;

-- 2. Add studio_id to spaces table
ALTER TABLE spaces ADD COLUMN IF NOT EXISTS studio_id TEXT DEFAULT 'kothrud-pune' REFERENCES studios(id);

-- 3. Add studio_id & approval_status to bookings table
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS studio_id TEXT DEFAULT 'kothrud-pune' REFERENCES studios(id);
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS approval_status TEXT DEFAULT 'Pending' CHECK (approval_status IN ('Pending', 'Approved', 'Rejected'));
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS rejection_reason TEXT DEFAULT '';

-- Create Indexes for performance
CREATE INDEX IF NOT EXISTS idx_bookings_studio ON bookings(studio_id);
CREATE INDEX IF NOT EXISTS idx_bookings_approval ON bookings(approval_status);
