import { useState } from 'react';
import CustomCursor from './components/CustomCursor';
import GlobalFX from './components/GlobalFX';
import Loading from './components/Loading';
import Nav from './components/Nav';
import SocialRail from './components/SocialRail';
import { useIsTouch } from './hooks/useIsTouch';
import Home from './pages/Home';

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
      <Home />
    </>
  );
}
