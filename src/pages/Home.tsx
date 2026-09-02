import { useRef } from 'react';
import Hero from '../components/Hero';
import Terminal from '../components/Terminal';
import Experience from '../components/Experience';
import Work from '../components/Work';
import ResearchTeaser from '../components/ResearchTeaser';
import Writings from '../components/Writings';
import Honors from '../components/Honors';
import Explore from '../components/Explore';
import Footer from '../components/Footer';
import { useSplitReveal } from '../hooks/useSplitReveal';

export default function Home() {
  const rootRef = useRef<HTMLDivElement>(null);
  useSplitReveal(rootRef, '.split-reveal');

  return (
    <div id="hero" ref={rootRef} className="relative w-full">
      <Hero />
      <Terminal />
      <Experience />
      <Work />
      <ResearchTeaser />
      <Writings />
      <Honors />
      <Explore />
      <Footer />
    </div>
  );
}
