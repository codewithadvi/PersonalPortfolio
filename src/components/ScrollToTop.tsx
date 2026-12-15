import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Ensures navigation between pages (e.g. Home -> Research)
 * automatically scrolls to the top of the viewport instead of
 * retaining previous scroll offset.
 */
export default function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);

  return null;
}
