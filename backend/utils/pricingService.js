const calculatePrice = (space, durationHours, bookingType = 'hourly') => {
    const hourly = Number(space.base_price_per_hour);
    const halfDay = space.half_day_price ? Number(space.half_day_price) : null;
    const fullDay = space.full_day_price ? Number(space.full_day_price) : null;

    if (bookingType === 'full_day' || durationHours >= 9) {
        return fullDay || hourly * durationHours;
    }
    if (bookingType === 'half_day' || durationHours >= 5) {
        return halfDay || hourly * durationHours;
    }
    return hourly * durationHours;
};

const getPackageSlots = (date) => {
    const base = `${date}T`;
    return [
        {
            id: 'morning',
            label: 'Morning Half-Day',
            sublabel: '9 AM – 2 PM (5 hrs)',
            startTime: `${base}09:00:00`,
            endTime: `${base}14:00:00`,
            durationHours: 5,
            bookingType: 'half_day',
        },
        {
            id: 'afternoon',
            label: 'Afternoon Half-Day',
            sublabel: '4 PM – 9 PM (5 hrs)',
            startTime: `${base}16:00:00`,
            endTime: `${base}21:00:00`,
            durationHours: 5,
            bookingType: 'half_day',
        },
        {
            id: 'evening',
            label: 'Evening Session',
            sublabel: '7 PM – 11 PM (4 hrs)',
            startTime: `${base}19:00:00`,
            endTime: `${base}23:00:00`,
            durationHours: 4,
            bookingType: 'hourly',
        },
        {
            id: 'fullday',
            label: 'Full Day',
            sublabel: '9 AM – 6 PM (9 hrs)',
            startTime: `${base}09:00:00`,
            endTime: `${base}18:00:00`,
            durationHours: 9,
            bookingType: 'full_day',
        },
    ];
};

module.exports = { calculatePrice, getPackageSlots };
