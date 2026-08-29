import SmoothScroll from '../components/SmoothScroll';
import Footer from '../components/Footer';
import Hero from '../sections/Hero';
import Terminal from '../sections/Terminal';
import DesktopOS from '../sections/DesktopOS';
import GaltonBoard from '../sections/GaltonBoard';
import FigTree from '../sections/FigTree';
import PublicationsStrip from '../sections/PublicationsStrip';

export default function Home() {
  return (
    <SmoothScroll>
      <main>
        <Hero />
        <Terminal />
        <DesktopOS />
        <GaltonBoard />
        <FigTree />
        <PublicationsStrip />
      </main>
      <Footer />
    </SmoothScroll>
  );
}
