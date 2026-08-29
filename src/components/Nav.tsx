import { Link, useLocation } from 'react-router-dom';
import './Nav.css';

const links = [
  { to: '/', label: 'home' },
  { to: '/projects', label: 'projects' },
  { to: '/research', label: 'research' },
];

export default function Nav() {
  const { pathname } = useLocation();

  return (
    <header className="nav">
      <Link to="/" className="nav-mark cursor-magnet">
        AD<span className="nav-mark-dot">_</span>
      </Link>
      <nav className="nav-links">
        {links.map((l) => (
          <Link
            key={l.to}
            to={l.to}
            className={`cursor-magnet nav-link ${pathname === l.to ? 'is-active' : ''}`}
          >
            {l.label}
          </Link>
        ))}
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
