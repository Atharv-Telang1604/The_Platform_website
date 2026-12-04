import { useState, useMemo } from 'react';

const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export default function BookingCalendar({ selectedDate, selectedDates, onDateChange, availableDates = [], blockedDates = [] }) {
  const today = useMemo(() => new Date(), []);
  const todayStr = useMemo(() => today.toISOString().split('T')[0], [today]);

  const activeDatesList = selectedDates || (selectedDate ? [selectedDate] : []);

  // Use the first selected date or today as the initial viewing month
  const initialDate = useMemo(() => {
    const ref = (activeDatesList && activeDatesList[0]) || todayStr;
    const [y, m] = ref.split('-').map(Number);
    return new Date(y || today.getFullYear(), (m ? m - 1 : today.getMonth()), 1);
  }, [activeDatesList, todayStr]);

  const [currentMonth, setCurrentMonth] = useState(initialDate);

  const displayYear = currentMonth.getFullYear();
  const displayMonth = currentMonth.getMonth();

  const prevMonth = (e) => {
    e.preventDefault();
    setCurrentMonth(new Date(displayYear, displayMonth - 1, 1));
  };

  const nextMonth = (e) => {
    e.preventDefault();
    setCurrentMonth(new Date(displayYear, displayMonth + 1, 1));
  };

  const calendarDays = useMemo(() => {
    const firstDay = new Date(displayYear, displayMonth, 1);
    const lastDay = new Date(displayYear, displayMonth + 1, 0);
    const startPad = firstDay.getDay();
    const days = [];

    for (let i = 0; i < startPad; i++) days.push(null);

    for (let d = 1; d <= lastDay.getDate(); d++) {
      const dateStr = `${displayYear}-${String(displayMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const isPast = dateStr < todayStr;
      const isBlocked = blockedDates.includes(dateStr);
      const isToday = dateStr === todayStr;
      days.push({ day: d, dateStr, isPast, isBlocked, isToday });
    }
    return days;
  }, [displayYear, displayMonth, todayStr, blockedDates]);

  return (
    <div
      className="booking-calendar-compact"
      style={{
        maxWidth: '320px',
        width: '100%',
        margin: '0 auto 1.25rem',
        backgroundColor: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: '14px',
        padding: '0.85rem',
        boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
      }}
    >
      {/* Small Concise Calendar Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '0.65rem',
          padding: '0 0.25rem',
        }}
      >
        <button
          type="button"
          onClick={prevMonth}
          aria-label="Previous month"
          style={{
            width: '28px',
            height: '28px',
            borderRadius: '50%',
            border: '1px solid #e2e8f0',
            backgroundColor: '#f8fafc',
            color: '#334155',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1rem',
            fontWeight: 700,
            lineHeight: 1,
            transition: 'all 0.15s ease',
          }}
        >
          ‹
        </button>

        <span style={{ fontWeight: 700, fontSize: '0.92rem', color: '#0f172a' }}>
          {MONTHS[displayMonth]} {displayYear}
        </span>

        <button
          type="button"
          onClick={nextMonth}
          aria-label="Next month"
          style={{
            width: '28px',
            height: '28px',
            borderRadius: '50%',
            border: '1px solid #e2e8f0',
            backgroundColor: '#f8fafc',
            color: '#334155',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1rem',
            fontWeight: 700,
            lineHeight: 1,
            transition: 'all 0.15s ease',
          }}
        >
          ›
        </button>
      </div>

      {/* Concise Weekday Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          textAlign: 'center',
          fontSize: '0.72rem',
          fontWeight: 700,
          color: '#64748b',
          marginBottom: '0.35rem',
        }}
      >
        {DAYS.map((d) => (
          <span key={d} style={{ padding: '0.15rem 0' }}>{d}</span>
        ))}
      </div>

      {/* Compact Day Cells Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: '3px',
        }}
      >
        {calendarDays.map((cell, i) => {
          if (!cell) {
            return <div key={`empty-${i}`} style={{ height: '34px' }} />;
          }

          const isSelected = activeDatesList.includes(cell.dateStr);
          const isDisabled = cell.isPast || cell.isBlocked;

          return (
            <button
              key={cell.dateStr}
              type="button"
              disabled={isDisabled}
              onClick={() => !isDisabled && onDateChange(cell.dateStr)}
              title={cell.isBlocked ? '🚫 Studio Date Blocked by Admin' : cell.dateStr}
              style={{
                height: '34px',
                width: '100%',
                borderRadius: '8px',
                border: isSelected
                  ? '2px solid #0284c7'
                  : cell.isToday
                  ? '1px dashed #0284c7'
                  : '1px solid transparent',
                backgroundColor: isSelected
                  ? '#0284c7'
                  : cell.isBlocked
                  ? '#fee2e2'
                  : cell.isPast
                  ? '#f8fafc'
                  : '#ffffff',
                color: isSelected
                  ? '#ffffff'
                  : cell.isBlocked
                  ? '#dc2626'
                  : cell.isPast
                  ? '#cbd5e1'
                  : '#0f172a',
                fontSize: '0.82rem',
                fontWeight: isSelected || cell.isToday ? 700 : 500,
                cursor: isDisabled ? 'not-allowed' : 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 0,
                position: 'relative',
                transition: 'all 0.15s ease',
                boxShadow: isSelected ? '0 2px 6px rgba(2,132,199,0.3)' : 'none',
              }}
            >
              <span>{cell.day}</span>
              {cell.isBlocked && (
                <span style={{ fontSize: '0.52rem', lineHeight: 1, position: 'absolute', bottom: '2px' }}>
                  🚫
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Concise Legend */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '1rem',
          marginTop: '0.65rem',
          paddingTop: '0.5rem',
          borderTop: '1px solid #f1f5f9',
          fontSize: '0.7rem',
          color: '#64748b',
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#0284c7' }} />
          Selected
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#e2e8f0' }} />
          Available
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#fee2e2', border: '1px solid #dc2626' }} />
          Blocked
        </span>
      </div>
    </div>
  );
}

