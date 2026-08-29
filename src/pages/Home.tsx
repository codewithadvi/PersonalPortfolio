import Hero from '../components/Hero';
import Experience from '../components/Experience';
import Projects from '../components/Projects';
import Writings from '../components/Writings';
import Footer from '../components/Footer';

export default function Home() {
  return (
    <div id="hero" className="relative w-full bg-bg">
      <Hero />
      <Experience />
      <Projects />
      <Writings />
      <Footer />
    </div>
  );
}
