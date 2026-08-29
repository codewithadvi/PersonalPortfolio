import { motion } from 'framer-motion';
import Reveal from '../components/Reveal';
import { experience } from '../data/resume';
import './Experience.css';

export default function Experience() {
  return (
    <section className="section" id="experience">
      <div className="container">
        <Reveal>
          <div className="eyebrow">02 — experience</div>
          <h2 className="section-title">Where the work actually happened.</h2>
        </Reveal>

        <div className="timeline">
          {experience.map((e, i) => (
            <motion.div
              className="timeline-item"
              key={e.id}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="timeline-marker">
                <span className="timeline-dot" />
                {i < experience.length - 1 && <span className="timeline-line" />}
              </div>
              <div className="timeline-card">
                <div className="timeline-head">
                  <h3>{e.org}</h3>
                  <span className="timeline-period">{e.period}</span>
                </div>
                <div className="timeline-title">{e.title}</div>
                <p className="timeline-summary">{e.summary}</p>
                <ul className="timeline-bullets">
                  {e.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
                <div className="timeline-tags">
                  {e.tags.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
