import { motion } from 'framer-motion';
import Footer from '../components/Footer';
import Reveal from '../components/Reveal';
import { projects } from '../data/resume';
import './Projects.css';

export default function Projects() {
  return (
    <main className="page-shell">
      <div className="container page-header">
        <div className="eyebrow">case studies</div>
        <h1 className="page-title">Things I built, and how.</h1>
        <p className="section-sub">
          Three projects, broken down past the resume bullet: the problem, the approach, the
          pipeline, and what came out the other end.
        </p>
      </div>

      {projects.map((p, i) => (
        <section className="project-case" id={p.id} key={p.id}>
          <div className="container">
            <Reveal>
              <div className="case-head">
                <div className="case-index">{String(i + 1).padStart(2, '0')}</div>
                <div>
                  <h2>{p.name}</h2>
                  <div className="case-date">{p.date}</div>
                  <p className="case-tagline">{p.tagline}</p>
                </div>
              </div>
            </Reveal>

            <div className="case-grid">
              <Reveal delay={0.05} className="case-block">
                <h3>Problem</h3>
                <p>{p.problem}</p>
              </Reveal>
              <Reveal delay={0.1} className="case-block">
                <h3>Approach</h3>
                <p>{p.approach}</p>
              </Reveal>
            </div>

            <Reveal delay={0.15}>
              <h3 className="pipeline-title">Pipeline</h3>
              <div className="pipeline">
                {p.pipeline.map((step, si) => (
                  <motion.div
                    key={step}
                    className="pipeline-step"
                    initial={{ opacity: 0, x: -12 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: si * 0.05, duration: 0.5 }}
                  >
                    <span className="pipeline-num">{si + 1}</span>
                    <span>{step}</span>
                    {si < p.pipeline.length - 1 && <span className="pipeline-arrow">→</span>}
                  </motion.div>
                ))}
              </div>
            </Reveal>

            <Reveal delay={0.2}>
              <div className="case-outcome">
                <h3>Outcome</h3>
                <p>{p.outcome}</p>
              </div>
            </Reveal>

            <Reveal delay={0.25}>
              <div className="case-tags">
                {p.tech.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            </Reveal>
          </div>
        </section>
      ))}

      <Footer />
    </main>
  );
}
