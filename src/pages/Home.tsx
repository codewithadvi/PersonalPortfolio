import { useRef, useState } from 'react';
import Hero from '../components/Hero';
import Terminal from '../components/Terminal';
import Experience from '../components/Experience';
import Work from '../components/Work';
import ResearchTeaser from '../components/ResearchTeaser';
import Writings from '../components/Writings';
import Honors from '../components/Honors';
import Explore from '../components/Explore';
import Footer from '../components/Footer';
import ResumeModal from '../components/ResumeModal';
import { useSplitReveal } from '../hooks/useSplitReveal';

export default function Home() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [resumeOpen, setResumeOpen] = useState(false);
  useSplitReveal(rootRef, '.split-reveal');

  return (
    <div id="hero" ref={rootRef} className="relative w-full">
      <Hero onOpenResume={() => setResumeOpen(true)} />
      <Terminal onOpenResume={() => setResumeOpen(true)} />
      <Experience onOpenResume={() => setResumeOpen(true)} />
      <Work />
      <ResearchTeaser />
      <Writings />
      <Honors />
      <Explore />
      <Footer />
      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
    </div>
  );
}
