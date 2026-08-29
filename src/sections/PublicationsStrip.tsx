import { Link } from 'react-router-dom';
import { publications, honors } from '../data/resume';
import Reveal from '../components/Reveal';
import './PublicationsStrip.css';

export default function PublicationsStrip() {
  return (
    <section className="section" id="publications">
      <div className="container">
        <Reveal>
          <div className="eyebrow">06 — on the record</div>
          <h2 className="section-title">Papers &amp; podiums.</h2>
          <p className="section-sub">Six publications, three hackathon wins, and a growing pull toward AI safety.</p>
        </Reveal>

        <div className="pub-grid">
          <Reveal delay={0.1} className="pub-col">
            <h3 className="pub-col-title">Publications</h3>
            <ul className="pub-list">
              {publications.slice(0, 4).map((p) => (
                <li key={p.title}>
                  <span className="pub-status">{p.status}</span>
                  <span className="pub-name">{p.title}</span>
                  <span className="pub-venue">{p.venue}</span>
                </li>
              ))}
            </ul>
            <Link to="/research" className="pub-more cursor-magnet">all 6 publications + AI safety notes ↗</Link>
          </Reveal>

          <Reveal delay={0.2} className="pub-col">
            <h3 className="pub-col-title">Honors</h3>
            <ul className="pub-list">
              {honors.map((h) => (
                <li key={h.title}>
                  <span className="pub-status is-win">win</span>
                  <span className="pub-name">{h.title}</span>
                  <span className="pub-venue">{h.date}</span>
                </li>
              ))}
            </ul>
            <Link to="/projects" className="pub-more cursor-magnet">see the projects behind them ↗</Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
