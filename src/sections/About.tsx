import Reveal from '../components/Reveal';
import { skills } from '../data/resume';
import './About.css';

const skillGroups: { label: string; items: string[] }[] = [
  { label: 'ML / Training', items: skills.ml },
  { label: 'NLP', items: skills.nlp },
  { label: 'Agents & Serving', items: skills.agents },
  { label: 'Vision', items: skills.vision },
  { label: 'Infra', items: skills.infra },
  { label: 'Robotics', items: skills.robotics },
];

export default function About() {
  return (
    <section className="section" id="about">
      <div className="container about-grid">
        <Reveal className="about-intro">
          <div className="eyebrow">01 — about</div>
          <h2 className="section-title">Somewhere between shipping and safety.</h2>
          <p className="about-body">
            I'm a B.Tech CS (AI) student at MAHE Bengaluru, currently an ML Intern at ISRO
            building an adversarial-robust, federated firewall for satellite ground-segment
            traffic. That work — watching a model make confident calls on inputs it's never
            seen, under real adversarial pressure — is what pulled me toward AI safety,
            alignment, and interpretability as a direction I keep reading and building toward.
          </p>
          <p className="about-body">
            The rest of my background spans further than that one project: ROS2 and Gazebo
            perception stacks for an autonomous underwater vehicle, deploying and quantizing
            multimodal LLMs in production, and shipping voice assistants to frontline workers
            across ten languages. I like systems that have to survive contact with the real
            world, not just a benchmark.
          </p>
        </Reveal>

        <Reveal delay={0.15} className="about-skills">
          {skillGroups.map((group) => (
            <div className="skill-group" key={group.label}>
              <div className="skill-group-label">{group.label}</div>
              <div className="skill-tags">
                {group.items.map((s) => (
                  <span className="skill-tag" key={s}>{s}</span>
                ))}
              </div>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
