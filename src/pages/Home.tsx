import { useRef } from 'react';
import Hero from '../components/Hero';
import Experience from '../components/Experience';
import Work from '../components/Work';
import TechStack from '../components/TechStack';
import Writings from '../components/Writings';
import Footer from '../components/Footer';
import { useSplitReveal } from '../hooks/useSplitReveal';

export default function Home() {
  const rootRef = useRef<HTMLDivElement>(null);
  useSplitReveal(rootRef, '.split-reveal');

  return (
    <div id="hero" ref={rootRef} className="relative w-full bg-bg">
      <Hero />
      <Experience />
      <Work />
      <TechStack />
      <Writings />
      <Footer />
    </div>
  );
}
