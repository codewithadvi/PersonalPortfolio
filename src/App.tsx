import { Routes, Route } from 'react-router-dom';
import CustomCursor from './components/CustomCursor';
import GlobalFX from './components/GlobalFX';
import Nav from './components/Nav';
import { useIsTouch } from './hooks/useIsTouch';
import Home from './pages/Home';
import Projects from './pages/Projects';
import Research from './pages/Research';

export default function App() {
  const isTouch = useIsTouch();

  return (
    <>
      {!isTouch && <CustomCursor />}
      <GlobalFX />
      <Nav />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/research" element={<Research />} />
      </Routes>
    </>
  );
}
