import { initials } from '@/ui/lib/format';
import { JoinNow } from '@/ui/landing/JoinNow';
import styles from '../page.module.css';
import { TESTIMONIALS, stack } from './landing-data';

/** "What citizens are saying": quote cards with initials avatars. */
export function TestimonialsSection() {
  return (
    <section
      id="voices"
      className={`section card-page smd-anchor ${styles.voices}`}
      style={stack(6)}
      aria-labelledby="testimonials-heading"
    >
      <div className="testimonials-section">
        <h2 id="testimonials-heading" className="testimonials-title">
          What citizens are saying
        </h2>
        <div className="testimonials-grid">
          {TESTIMONIALS.map((item) => (
            <figure key={item.name} className={`testimonial-card ${styles.flush}`}>
              <div className="testimonial-avatar smd-initials" aria-hidden="true">
                {initials(item.name)}
              </div>
              <blockquote className={`testimonial-text ${styles.flush}`}>&ldquo;{item.text}&rdquo;</blockquote>
              <figcaption className="testimonial-author">
                {item.name}, {item.city}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Closing "Join Samadhan" card page. */
export function JoinSection() {
  return (
    <section
      id="join"
      className="section card-page join-now-page smd-anchor"
      style={stack(7)}
      aria-label="Join Samadhan"
    >
      <div className={`container ${styles.fullHeight}`}>
        <JoinNow />
      </div>
    </section>
  );
}
