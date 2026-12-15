import { useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import CustomCursor from './components/CustomCursor';
import GlobalFX from './components/GlobalFX';
import Nav from './components/Nav';
import SiteBackground from './components/SiteBackground';
import SocialRail from './components/SocialRail';
import WormholeIntro from './components/WormholeIntro';
import { useIsTouch } from './hooks/useIsTouch';
import ScrollToTop from './components/ScrollToTop';
import Home from './pages/Home';
import Research from './pages/Research';

export default function App() {
  const isTouch = useIsTouch();
  const [isLoading, setIsLoading] = useState(true);

  return (
    <>
      <ScrollToTop />
      {isLoading && <WormholeIntro onDone={() => setIsLoading(false)} />}
      {!isTouch && <CustomCursor />}
      <SiteBackground />
      <GlobalFX />
      <Nav />
      <SocialRail />
      <div className="relative z-10">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/research" element={<Research />} />
        </Routes>
      </div>
    </>
  );
}
