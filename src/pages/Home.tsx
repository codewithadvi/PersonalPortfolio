import Hero from '../components/Hero';
import Experience from '../components/Experience';
import Work from '../components/Work';
import Writings from '../components/Writings';
import Footer from '../components/Footer';

export default function Home() {
  return (
    <div id="hero" className="relative w-full bg-bg">
      <Hero />
      <Experience />
      <Work />
      <Writings />
      <Footer />
    </div>
  );
}
