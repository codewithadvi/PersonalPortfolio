import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import CustomCursor from './components/CustomCursor';
import Nav from './components/Nav';
import { useIsTouch } from './hooks/useIsTouch';
import Home from './pages/Home';
import Projects from './pages/Projects';
import Research from './pages/Research';

function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: 'easeInOut' }}
    >
      {children}
    </motion.div>
  );
}

export default function App() {
  const location = useLocation();
  const isTouch = useIsTouch();

  return (
    <>
      {!isTouch && <CustomCursor />}
      <Nav />
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<PageTransition><Home /></PageTransition>} />
          <Route path="/projects" element={<PageTransition><Projects /></PageTransition>} />
          <Route path="/research" element={<PageTransition><Research /></PageTransition>} />
        </Routes>
      </AnimatePresence>
    </>
  );
}
