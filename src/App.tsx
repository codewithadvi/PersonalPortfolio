import { useState } from 'react';
import CustomCursor from './components/CustomCursor';
import GlobalFX from './components/GlobalFX';
import Nav from './components/Nav';
import SiteBackground from './components/SiteBackground';
import SocialRail from './components/SocialRail';
import WormholeIntro from './components/WormholeIntro';
import { useIsTouch } from './hooks/useIsTouch';
import Home from './pages/Home';

export default function App() {
  const isTouch = useIsTouch();
  const [isLoading, setIsLoading] = useState(true);

  return (
    <>
      {isLoading && <WormholeIntro onDone={() => setIsLoading(false)} />}
      {!isTouch && <CustomCursor />}
      <SiteBackground />
      <GlobalFX />
      <Nav />
      <SocialRail />
      <div className="relative z-10">
        <Home />
      </div>
    </>
  );
}
