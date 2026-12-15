import { Link, useLocation } from 'react-router-dom';
import './Nav.css';

export default function Nav() {
  const location = useLocation();

  return (
    <header className="nav">
      <Link to="/" className="nav-mark cursor-magnet">
        AD<span className="nav-mark-dot">_</span>
      </Link>

      <nav className="nav-links">
        <Link
          to="/"
          className={`cursor-magnet nav-link ${
            location.pathname === '/' ? 'is-active font-semibold text-cyan' : ''
          }`}
        >
          Home
        </Link>
        <Link
          to="/research"
          className={`cursor-magnet nav-link ${
            location.pathname === '/research' ? 'is-active font-semibold text-cyan' : ''
          }`}
        >
          Research
        </Link>
        <a
          href="https://mail.google.com/mail/?view=cm&fs=1&to=advithiya.duddu@gmail.com"
          target="_blank"
          rel="noreferrer"
          className="cursor-magnet nav-cta"
        >
          say hi ↗
        </a>
      </nav>
    </header>
  );
}
