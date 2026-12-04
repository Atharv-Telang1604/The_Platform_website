import { useState } from 'react';
import { whatsappLink, TIME_SLOTS } from '../config/site';
import DatePicker from './DatePicker';

const SPACE_OPTIONS = [
  'Podcast Studio',
  'Performance',
  'Coworking Desk',
  'Meeting Room',
];

export default function BookingInquiryForm({ spaces = [] }) {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    space: '',
    duration: '',
    guests: '',
    date: '',
    timeSlot: '',
    notes: '',
  });

  const spaceOptions = spaces.length > 0
    ? spaces.map((s) => s.name)
    : SPACE_OPTIONS;

  const buildMessage = () => {
    const lines = [
      '*New Reservation Request — The Platform*',
      '',
      `Name: ${form.name}`,
      `Phone: ${form.phone}`,
      form.email ? `Email: ${form.email}` : null,
      `Space: ${form.space}`,
      form.duration ? `Duration: ${form.duration}` : null,
      form.guests ? `Guests: ${form.guests}` : null,
      `Preferred date: ${form.date}`,
      `Preferred time: ${form.timeSlot}`,
      form.notes ? `Special requirements: ${form.notes}` : null,
    ].filter(Boolean);
    return lines.join('\n');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.phone || !form.space || !form.duration || !form.date || !form.timeSlot) return;
    window.open(whatsappLink(buildMessage()), '_blank', 'noopener,noreferrer');
  };

  const handleChat = () => {
    window.open(whatsappLink('Hi! I have a question about booking at The Platform.'), '_blank', 'noopener,noreferrer');
  };

  return (
    <form className="booking-inquiry-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label>Your Name *</label>
        <input className="form-input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      </div>
      <div className="form-group">
        <label>Phone (WhatsApp) *</label>
        <input className="form-input" type="tel" required value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })} />
      </div>
      <div className="form-group">
        <label>Email</label>
        <input className="form-input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      </div>
      <div className="form-group">
        <label>Space *</label>
        <select className="form-input" required value={form.space} onChange={(e) => setForm({ ...form, space: e.target.value })}>
          <option value="">Select a space</option>
          {spaceOptions.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>Duration *</label>
          <select className="form-input" required value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })}>
            <option value="">Choose duration</option>
            <option value="2 Hours">2 Hours</option>
            <option value="6 Hours">6 Hours</option>
          </select>
        </div>
        <div className="form-group">
          <label>Guests</label>
          <input
            className="form-input"
            type="number"
            min="1"
            placeholder="4"
            value={form.guests}
            onChange={(e) => setForm({ ...form, guests: e.target.value })}
          />
        </div>
      </div>
      <div className="form-group">
        <label>Preferred Date *</label>
        <input
          className="form-input"
          type="date"
          required
          value={form.date}
          min={new Date().toISOString().split('T')[0]}
          onChange={(e) => setForm({ ...form, date: e.target.value })}
        />
      </div>
      <div className="form-group">
        <label>Preferred Time *</label>
        <select className="form-input" required value={form.timeSlot} onChange={(e) => setForm({ ...form, timeSlot: e.target.value })}>
          <option value="">Select preferred time</option>
          {TIME_SLOTS.map((slot) => <option key={slot.label} value={slot.label}>{slot.label}</option>)}
        </select>
      </div>
      <div className="form-group">
        <label>Notes</label>
        <textarea className="form-input" rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Any special requirements..." />
      </div>
      <div className="booking-actions" style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
        <button type="submit" className="btn btn-primary" style={{ flex: 1, minWidth: '160px' }}>Send Reservation</button>
        <button type="button" className="btn btn-whatsapp" style={{ flex: 1, minWidth: '160px' }} onClick={handleChat}>Chat With Us</button>
      </div>
    </form>
  );
}
