import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import CustomCursor from './components/CustomCursor';
import GlobalFX from './components/GlobalFX';
import Loading from './components/Loading';
import Nav from './components/Nav';
import SocialRail from './components/SocialRail';
import { useIsTouch } from './hooks/useIsTouch';
import Home from './pages/Home';
import Projects from './pages/Projects';
import Research from './pages/Research';

export default function App() {
  const isTouch = useIsTouch();
  const [isLoading, setIsLoading] = useState(true);

  return (
    <>
      {isLoading && <Loading onDone={() => setIsLoading(false)} />}
      {!isTouch && <CustomCursor />}
      <GlobalFX />
      <Nav />
      <SocialRail />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/research" element={<Research />} />
      </Routes>
    </>
  );
}
