import { Link } from 'react-router-dom';
import Reveal from '../components/Reveal';
import { projects } from '../data/resume';
import './ProjectsTeaser.css';

export default function ProjectsTeaser() {
  return (
    <section className="section" id="projects">
      <div className="container">
        <Reveal>
          <div className="eyebrow">03 — selected work</div>
          <h2 className="section-title">Three things I built and would build again.</h2>
        </Reveal>

        <div className="teaser-grid">
          {projects.map((p, i) => (
            <Reveal delay={i * 0.08} key={p.id}>
              <Link to={`/projects#${p.id}`} className="teaser-card cursor-magnet">
                <div className="teaser-index">{String(i + 1).padStart(2, '0')}</div>
                <h3>{p.name}</h3>
                <p>{p.tagline}</p>
                <div className="teaser-tags">
                  {p.tech.slice(0, 4).map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
                <span className="teaser-link">case study ↗</span>
              </Link>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.3}>
          <Link to="/projects" className="teaser-more cursor-magnet">view all case studies ↗</Link>
        </Reveal>
      </div>
    </section>
  );
}
