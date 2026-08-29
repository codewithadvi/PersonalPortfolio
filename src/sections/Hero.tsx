import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useIsTouch } from '../hooks/useIsTouch';
import { profile } from '../data/resume';
import HeroCanvas from './HeroCanvas';
import './Hero.css';

export default function Hero() {
  const isTouch = useIsTouch();
  const [roleIndex, setRoleIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setRoleIndex((i) => (i + 1) % profile.roles.length);
    }, 2600);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="hero">
      <div className="hero-bg">
        {isTouch ? <div className="hero-bg-static" /> : <HeroCanvas />}
      </div>
      <div className="hero-vignette" />

      <div className="hero-content container">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="eyebrow"
        >
          available for select collaborations
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="hero-title"
        >
          <span className="text-gradient">{profile.name}</span>
        </motion.h1>

        <div className="hero-role">
          <span className="hero-role-prompt">$</span>
          <span className="hero-role-text" key={roleIndex}>
            {profile.roles[roleIndex]}
          </span>
          <span className="hero-role-caret">_</span>
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="hero-desc"
        >
          B.Tech CS (AI) @ MAHE Bengaluru. I build ML systems that ship — from a
          federated firewall running inside ISRO’s infrastructure to agentic
          pipelines that audit their own fairness — and I’m slowly pointing all
          of it toward AI safety.
        </motion.p>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.7 }}
          className="hero-actions"
        >
          <a href="#terminal" className="hero-btn cursor-magnet">open terminal</a>
          <a href="/projects" className="hero-btn hero-btn-ghost cursor-magnet">view projects</a>
        </motion.div>
      </div>

      <motion.div
        className="hero-scroll"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.8 }}
      >
        <div className="hero-scroll-line" />
        <span>scroll</span>
      </motion.div>
    </section>
  );
}
