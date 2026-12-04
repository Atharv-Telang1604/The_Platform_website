import { TESTIMONIALS } from '../config/site';

export default function Testimonials() {
  return (
    <section className="section testimonials-section">
      <div className="section-header">
        <span className="overline">Social Proof</span>
        <h2 className="display">What Creators Say</h2>
      </div>
      <div className="testimonials-grid">
        {TESTIMONIALS.map((t, i) => (
          <blockquote key={i} className="testimonial-card">
            <p>&ldquo;{t.text}&rdquo;</p>
            <footer>
              <strong>{t.name}</strong>
              <span>{t.role}</span>
            </footer>
          </blockquote>
        ))}
      </div>
    </section>
  );
}
