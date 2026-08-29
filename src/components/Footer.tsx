import { profile } from '../data/resume';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-col">
          <div className="footer-name">Advithiya Duddu</div>
          <div className="footer-loc">{profile.location} · building &amp; occasionally publishing</div>
        </div>
        <div className="footer-links">
          <a href={profile.links.email} className="cursor-magnet">email</a>
          <a href={profile.links.github} target="_blank" rel="noreferrer" className="cursor-magnet">github</a>
          <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className="cursor-magnet">linkedin</a>
          <a href={profile.links.medium} target="_blank" rel="noreferrer" className="cursor-magnet">medium</a>
        </div>
        <div className="footer-meta">
          © {new Date().getFullYear()} — built with react-three-fiber, framer-motion &amp; too much coffee.
        </div>
      </div>
    </footer>
  );
}
