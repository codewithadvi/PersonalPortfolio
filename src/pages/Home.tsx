import SmoothScroll from '../components/SmoothScroll';
import Footer from '../components/Footer';
import Hero from '../sections/Hero';
import About from '../sections/About';
import Experience from '../sections/Experience';
import ProjectsTeaser from '../sections/ProjectsTeaser';
import PublicationsStrip from '../sections/PublicationsStrip';

export default function Home() {
  return (
    <SmoothScroll>
      <main>
        <Hero />
        <About />
        <Experience />
        <ProjectsTeaser />
        <PublicationsStrip />
      </main>
      <Footer />
    </SmoothScroll>
  );
}
