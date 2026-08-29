import Footer from '../components/Footer';
import Reveal from '../components/Reveal';
import { publications } from '../data/resume';
import './Research.css';

export default function Research() {
  return (
    <main className="page-shell">
      <div className="container page-header">
        <div className="eyebrow">publications &amp; direction</div>
        <h1 className="page-title">Research.</h1>
        <p className="section-sub">
          Six publications spanning edge ML, quantum-classical networks, and CNN/ViT
          architectures — and an honest note on where I'm actually pointed next.
        </p>
      </div>

      <section className="container">
        <Reveal>
          <div className="pub-table">
            {publications.map((p) => (
              <div className="pub-row" key={p.title}>
                <div className="pub-row-status">
                  <span className={`status-pill ${p.status === 'Published' ? 'is-published' : 'is-accepted'}`}>
                    {p.status}
                  </span>
                </div>
                <div className="pub-row-main">
                  <h3>{p.title}</h3>
                  <div className="pub-row-venue">{p.venue}</div>
                </div>
                <div className="pub-row-doi">
                  {p.doi ? (
                    <a href={`https://doi.org/${p.doi}`} target="_blank" rel="noreferrer" className="cursor-magnet">
                      doi ↗
                    </a>
                  ) : (
                    <span className="pub-row-nodoi">doi pending</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="section container">
        <Reveal>
          <div className="direction-panel">
            <div className="eyebrow">a direction, not a credential</div>
            <h2 className="section-title">On AI safety, alignment &amp; interpretability</h2>
            <div className="direction-body">
              <p>
                I want to be upfront about this: I'm not going to claim expertise I don't have.
                What I have is a growing pull toward AI safety, alignment, and mechanistic
                interpretability — and a concrete reason it started.
              </p>
              <p>
                Building the WAF at ISRO put me face to face with a version of the same problem
                safety researchers work on daily: a model has to make a confident call on inputs
                it was never trained on, under adversarial pressure, with real consequences for
                being wrong. Frozen-encoder clustering for unseen attack types is, in miniature,
                a robustness-to-distribution-shift problem. The LLM-in-the-loop quarantine path
                for low-confidence requests is, in miniature, a question about when a system
                should defer instead of act. Federating the architecture so raw traffic never
                leaves a client is, in miniature, a question about what a model is allowed to see
                and remember.
              </p>
              <p>
                None of that makes me an alignment researcher. It made me realize the questions I
                find most interesting — what is a model actually representing internally, how do
                you tell when it's about to fail, how do you build something that stays honest
                under pressure it wasn't trained for — are the questions mechanistic
                interpretability and AI safety are built around. So that's where I'm reading,
                experimenting, and slowly reorienting my project choices. Aletheia (the fairness
                auditing pipeline) was the first project I built specifically because it sits on
                that path, not because it looked good on a resume.
              </p>
              <p className="direction-emphasis">
                This is an emerging focus, honestly labeled as one. I'd rather say that plainly
                than dress up applied ML work as something it isn't.
              </p>
            </div>
          </div>
        </Reveal>
      </section>

      <Footer />
    </main>
  );
}
