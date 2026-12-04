const mapUser = (row) => {
    if (!row) return null;
    return {
        id: row.id,
        name: row.name,
        email: row.email,
        phone: row.phone,
        googleId: row.google_id,
        role: row.role,
        profilePicture: row.profile_picture,
        billingDetails: row.billing_details,
        isVerified: row.is_verified,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
    };
};

const mapSpace = (row) => {
    if (!row) return null;
    return {
        id: row.id,
        studioId: row.studio_id || 'kothrud-pune',
        name: row.name,
        tagline: row.tagline,
        description: row.description,
        price: row.price !== undefined && row.price !== null ? Number(row.price) : Number(row.base_price_per_hour || 0),
        originalPrice: row.original_price ? Number(row.original_price) : null,
        duration: row.duration || '6 Hours',
        basePricePerHour: Number(row.base_price_per_hour || 0),
        halfDayPrice: row.half_day_price ? Number(row.half_day_price) : null,
        fullDayPrice: row.full_day_price ? Number(row.full_day_price) : null,
        bufferTimeMinutes: row.buffer_time_minutes,
        capacity: row.capacity,
        amenities: row.amenities || [],
        images: row.images || [],
        isActive: row.is_active,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
    };
};

const mapBooking = (row) => {
    if (!row) return null;
    return {
        id: row.id,
        userId: row.user_id,
        spaceId: row.space_id,
        startTime: row.start_time,
        endTime: row.end_time,
        durationHours: Number(row.duration_hours),
        totalPrice: Number(row.total_price),
        paymentStatus: row.payment_status,
        razorpayOrderId: row.razorpay_order_id,
        razorpayPaymentId: row.razorpay_payment_id,
        isCancelled: row.is_cancelled,
        createdAt: row.created_at,
    };
};

module.exports = { mapUser, mapSpace, mapBooking };
