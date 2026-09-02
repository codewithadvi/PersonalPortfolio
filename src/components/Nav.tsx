import { Link } from 'react-router-dom';
import './Nav.css';

export default function Nav() {
  return (
    <header className="nav">
      <Link to="/" className="nav-mark cursor-magnet">
        AD<span className="nav-mark-dot">_</span>
      </Link>
      <nav className="nav-links">
        <Link to="/research" className="cursor-magnet nav-link">
          research
        </Link>
        <a
          href="mailto:advithiya.duddu@gmail.com"
          className="cursor-magnet nav-cta"
        >
          say hi ↗
        </a>
      </nav>
    </header>
  );
}
