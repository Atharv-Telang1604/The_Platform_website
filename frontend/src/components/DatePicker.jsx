import { useState, useRef, useEffect } from 'react';
import BookingCalendar from './BookingCalendar';

export default function DatePicker({ selectedDate, onDateChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const pickerRef = useRef(null);

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const [year, month, day] = dateStr.split('-');
    return `${day}/${month}/${year}`;
  };

  const handleClose = (e) => {
    if (pickerRef.current && !pickerRef.current.contains(e.target)) {
      setIsOpen(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('mousedown', handleClose);
    }
    return () => {
      document.removeEventListener('mousedown', handleClose);
    };
  }, [isOpen]);

  return (
    <div className="date-picker" ref={pickerRef}>
      <div className="date-picker-input-wrapper" onClick={() => setIsOpen(!isOpen)}>
        <input
          type="text"
          className="form-input date-picker-input"
          value={formatDate(selectedDate)}
          placeholder="DD/MM/YYYY"
          readOnly
        />
        <svg className="date-picker-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
          <line x1="16" y1="2" x2="16" y2="6"></line>
          <line x1="8" y1="2" x2="8" y2="6"></line>
          <line x1="3" y1="10" x2="21" y2="10"></line>
        </svg>
      </div>
      {isOpen && (
        <div className="date-picker-dropdown">
          <BookingCalendar
            selectedDate={selectedDate}
            onDateChange={(date) => {
              onDateChange(date);
              setIsOpen(false);
            }}
          />
        </div>
      )}
    </div>
  );
}
