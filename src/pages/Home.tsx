import { useRef } from 'react';
import Hero from '../components/Hero';
import AsciiHero from '../components/AsciiHero';
import Terminal from '../components/Terminal';
import Experience from '../components/Experience';
import Work from '../components/Work';
import Honors from '../components/Honors';
import Writings from '../components/Writings';
import Footer from '../components/Footer';
import { useSplitReveal } from '../hooks/useSplitReveal';

export default function Home() {
  const rootRef = useRef<HTMLDivElement>(null);
  useSplitReveal(rootRef, '.split-reveal');

  return (
    <div id="hero" ref={rootRef} className="relative w-full bg-bg">
      <Hero />
      <AsciiHero />
      <Terminal />
      <Experience />
      <Work />
      <Honors />
      <Writings />
      <Footer />
    </div>
  );
}
