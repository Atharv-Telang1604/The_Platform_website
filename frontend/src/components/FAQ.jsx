import { useState } from 'react';
import { FAQ_ITEMS } from '../config/site';

export default function FAQ() {
  const [open, setOpen] = useState(0);

  return (
    <section className="section faq-section">
      <div className="section-header">
        <span className="overline">FAQ</span>
        <h2 className="display">Quick Answers</h2>
      </div>
      <div className="faq-list">
        {FAQ_ITEMS.map((item, i) => (
          <div key={i} className={`faq-item ${open === i ? 'open' : ''}`}>
            <button type="button" className="faq-question" onClick={() => setOpen(open === i ? -1 : i)}>
              {item.q}
              <span className="faq-icon">{open === i ? '−' : '+'}</span>
            </button>
            {open === i && <div className="faq-answer">{item.a}</div>}
          </div>
        ))}
      </div>
    </section>
  );
}
