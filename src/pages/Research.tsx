import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { publications } from '../data/resume';
import Footer from '../components/Footer';

const RESEARCH_THEMES = [
  {
    id: 'mech-interp',
    title: 'Mechanistic Interpretability',
    blurb: 'Reverse-engineering neural networks into readable circuits, identifying specialized attention heads, and dissecting latent feature representations.',
    color: '#ffb020',
  },
  {
    id: 'alignment',
    title: 'AI Alignment & Safety',
    blurb: 'Designing scalable oversight protocols and steering vectors to ensure capable LLM reasoning remains safe, transparent, and aligned with human intent.',
    color: '#ff6b35',
  },
  {
    id: 'circuits',
    title: 'Induction & Attention Circuits',
    blurb: 'Studying in-context learning dynamics and circuit motifs that allow transformer models to copy, repeat, and complete multi-step reasoning chains.',
    color: '#e8590c',
  },
  {
    id: 'edge-opt',
    title: 'Edge Optimization & Dehazing',
    blurb: 'Structural reparameterization and spectral gating algorithms for real-time computer vision deployment on constrained IoT edge hardware.',
    color: '#ffd580',
  },
];

/**
 * Interactive 3D Canvas showing a dynamic Neural Interpretability Network Graph
 * with glowing node activations, connecting synaptic pulses, and mouse interaction.
 */
function InterpretabilityGraph3D() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeMode, setActiveMode] = useState<'circuits' | 'features' | 'pulses'>('circuits');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.clientWidth);
    let height = (canvas.height = canvas.clientHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.clientWidth;
      height = canvas.height = canvas.clientHeight;
    };
    window.addEventListener('resize', handleResize);

    // Create 3D neural node cluster
    const numNodes = 42;
    const nodes = Array.from({ length: numNodes }, (_, i) => ({
      x: (Math.random() - 0.5) * width * 0.7 + width / 2,
      y: (Math.random() - 0.5) * height * 0.7 + height / 2,
      z: Math.random() * 200 - 100,
      radius: Math.random() * 3.5 + 2.5,
      layer: Math.floor((i / numNodes) * 4),
      activation: Math.random(),
      speed: Math.random() * 0.02 + 0.008,
      pulse: Math.random() * Math.PI * 2,
    }));

    let mouseX = width / 2;
    let mouseY = height / 2;

    const onPointerMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseX = e.clientX - rect.left;
      mouseY = e.clientY - rect.top;
    };
    canvas.addEventListener('mousemove', onPointerMove);

    let time = 0;

    const render = () => {
      time += 0.02;
      ctx.clearRect(0, 0, width, height);

      // Draw faint background grid
      ctx.strokeStyle = 'rgba(255, 176, 32, 0.04)';
      ctx.lineWidth = 1;
      const gridSize = 40;
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Update and connect nodes
      nodes.forEach((node, i) => {
        node.pulse += node.speed;
        const currentActivation = (Math.sin(node.pulse + time) + 1) / 2;

        // Draw synaptical connections between adjacent layer nodes
        nodes.forEach((targetNode, j) => {
          if (i >= j) return;
          const dx = targetNode.x - node.x;
          const dy = targetNode.y - node.y;
          const dist = Math.hypot(dx, dy);

          if (dist < 140) {
            const alpha = (1 - dist / 140) * 0.35 * currentActivation;
            ctx.beginPath();
            ctx.moveTo(node.x, node.y);
            ctx.lineTo(targetNode.x, targetNode.y);

            if (activeMode === 'circuits') {
              ctx.strokeStyle = `rgba(255, 176, 32, ${alpha * 1.5})`;
              ctx.lineWidth = 1.5;
            } else if (activeMode === 'features') {
              ctx.strokeStyle = `rgba(232, 89, 12, ${alpha * 1.8})`;
              ctx.lineWidth = 2;
            } else {
              ctx.strokeStyle = `rgba(255, 107, 53, ${alpha * 2})`;
              ctx.lineWidth = 1;
            }
            ctx.stroke();

            // Animated pulse traveling along synapse line
            if (activeMode === 'pulses' && Math.random() > 0.92) {
              const progress = (time * 1.5 + i) % 1;
              const px = node.x + dx * progress;
              const py = node.y + dy * progress;
              ctx.beginPath();
              ctx.arc(px, py, 2, 0, Math.PI * 2);
              ctx.fillStyle = '#ffb020';
              ctx.shadowColor = '#ffb020';
              ctx.shadowBlur = 8;
              ctx.fill();
              ctx.shadowBlur = 0;
            }
          }
        });

        // Mouse attraction pull
        const distMouse = Math.hypot(mouseX - node.x, mouseY - node.y);
        if (distMouse < 180) {
          node.x += (mouseX - node.x) * 0.015;
          node.y += (mouseY - node.y) * 0.015;
        }

        // Draw Glowing Node Neuron
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius * (0.8 + currentActivation * 0.5), 0, Math.PI * 2);

        const glowColor =
          node.layer === 0 ? '#ffb020' : node.layer === 1 ? '#ff6b35' : node.layer === 2 ? '#e8590c' : '#ffd580';

        ctx.fillStyle = glowColor;
        ctx.shadowColor = glowColor;
        ctx.shadowBlur = 12 * currentActivation;
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('mousemove', onPointerMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, [activeMode]);

  return (
    <div className="relative mx-auto my-6 h-[380px] w-full max-w-5xl overflow-hidden rounded-3xl border border-cyan/30 bg-[#0a0810]/90 backdrop-blur-2xl shadow-[0_0_50px_rgba(255,176,32,0.18)]">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Top Overlay Badge */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between p-4 sm:p-6">
        <div className="flex items-center gap-2 rounded-full border border-cyan/40 bg-black/60 px-4 py-1.5 font-mono text-xs text-cyan backdrop-blur-md">
          <span className="h-2 w-2 rounded-full bg-cyan animate-pulse" />
          Neural Circuit Activation Graph
        </div>
      </div>

      {/* Interactive Mode Control Buttons */}
      <div className="pointer-events-auto absolute inset-x-0 bottom-0 flex justify-center gap-2 p-4 sm:p-6 bg-gradient-to-t from-black/80 to-transparent">
        <button
          type="button"
          onClick={() => setActiveMode('circuits')}
          className={`cursor-hover rounded-full px-4 py-1.5 font-mono text-xs transition-all ${
            activeMode === 'circuits'
              ? 'border border-cyan bg-cyan/20 text-cyan shadow-lg shadow-cyan/20'
              : 'border border-white/15 bg-black/40 text-dim hover:text-ink'
          }`}
        >
          Attention Circuits
        </button>
        <button
          type="button"
          onClick={() => setActiveMode('features')}
          className={`cursor-hover rounded-full px-4 py-1.5 font-mono text-xs transition-all ${
            activeMode === 'features'
              ? 'border border-cyan bg-cyan/20 text-cyan shadow-lg shadow-cyan/20'
              : 'border border-white/15 bg-black/40 text-dim hover:text-ink'
          }`}
        >
          Feature Vectors
        </button>
        <button
          type="button"
          onClick={() => setActiveMode('pulses')}
          className={`cursor-hover rounded-full px-4 py-1.5 font-mono text-xs transition-all ${
            activeMode === 'pulses'
              ? 'border border-cyan bg-cyan/20 text-cyan shadow-lg shadow-cyan/20'
              : 'border border-white/15 bg-black/40 text-dim hover:text-ink'
          }`}
        >
          Synaptic Pulses
        </button>
      </div>
    </div>
  );
}

export default function Research() {
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  return (
    <div className="relative w-full min-h-screen">
      {/* Clear Top Breadcrumb Navigation */}
      <section className="relative bg-bg/40 px-6 pb-8 pt-28 sm:px-12 sm:pt-36 lg:px-24 border-b border-white/10">
        <div className="mx-auto max-w-5xl">
          <div className="mb-6 flex items-center gap-3 font-mono text-xs text-dim">
            <Link to="/" className="cursor-hover hover:text-cyan transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-cyan font-semibold">Research</span>
          </div>

          <div className="mb-3 font-mono text-xs uppercase tracking-[0.25em] text-cyan font-semibold">
            Mechanistic Interpretability &amp; Alignment
          </div>
          <h1 className="font-display text-3xl font-bold text-ink sm:text-5xl leading-tight">
            Turning neural networks into{' '}
            <span className="bg-gradient-to-r from-cyan via-amber to-pink bg-clip-text text-transparent">
              transparent glass boxes
            </span>
          </h1>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-dim sm:text-base">
            Exploring what neurons represent, how attention heads form induction circuits, and how we can steer high-capacity models towards verifiable safety and transparency.
          </p>
        </div>
      </section>

      {/* Interactive 3D Circuit Graph Visualizer */}
      <section className="relative bg-bg/40 px-6 py-12 sm:px-12 lg:px-24">
        <div className="mx-auto max-w-5xl">
          <InterpretabilityGraph3D />
        </div>
      </section>

      {/* Core Research Focus Areas */}
      <section className="relative bg-bg/40 px-6 py-12 sm:px-12 lg:px-24">
        <div className="mx-auto max-w-5xl">
          <div className="mb-8">
            <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">
              Research Directions
            </h2>
            <p className="mt-2 text-xs font-mono text-dim">
              Key areas of investigation across interpretability, alignment, and edge systems.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            {RESEARCH_THEMES.map((theme, i) => (
              <motion.div
                key={theme.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.4, delay: i * 0.06 }}
                className="group cursor-hover relative overflow-hidden rounded-2xl border border-white/10 bg-[#0e0b14]/80 p-6 backdrop-blur-xl transition-all duration-300 hover:border-cyan/50 hover:bg-[#161120] shadow-lg hover:shadow-[0_0_30px_rgba(255,176,32,0.15)]"
              >
                <div className="mb-4 flex items-center justify-between">
                  <span className="font-mono text-xs text-dim/60">0{i + 1}</span>
                  <div
                    className="h-2 w-2 rounded-full"
                    style={{ background: theme.color }}
                  />
                </div>
                <h3 className="mb-2 font-display text-lg font-semibold text-ink group-hover:text-cyan transition-colors">
                  {theme.title}
                </h3>
                <p className="font-mono text-xs leading-relaxed text-dim">
                  {theme.blurb}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Publications Showcase */}
      <section className="relative bg-bg/40 px-6 py-16 sm:px-12 lg:px-24">
        <div className="mx-auto max-w-5xl">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end border-b border-white/10 pb-6">
            <div>
              <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">
                Publications &amp; Papers
              </h2>
              <p className="mt-2 text-xs font-mono text-dim">
                Peer-reviewed research across IEEE conferences, edge optimization, and RL.
              </p>
            </div>
            <div className="font-mono text-xs text-cyan font-semibold">
              {publications.length} Accepted / Published Papers
            </div>
          </div>

          {/* Publication Cards */}
          <div className="grid gap-5 sm:grid-cols-2">
            {publications.map((pub, i) => (
              <motion.div
                key={pub.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.4, delay: i * 0.04 }}
                className="group relative flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0e0b14]/80 p-6 backdrop-blur-xl transition-all duration-300 hover:border-cyan/50 hover:bg-[#161120] shadow-md hover:shadow-[0_0_30px_rgba(255,176,32,0.15)]"
              >
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <span className="font-mono text-2xl font-bold text-white/10">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${
                        pub.status === 'Published'
                          ? 'border-cyan/40 bg-cyan/10 text-cyan'
                          : 'border-amber/40 bg-amber/10 text-amber'
                      }`}
                    >
                      {pub.status}
                    </span>
                  </div>

                  <h3 className="font-display text-base sm:text-lg font-semibold leading-snug text-ink group-hover:text-cyan transition-colors">
                    {pub.title}
                  </h3>
                  <p className="mt-2 font-mono text-[11px] uppercase tracking-wider text-pink/90">
                    {pub.venue}
                  </p>
                </div>

                {(pub.link || pub.doi) && (
                  <a
                    href={pub.link || `https://doi.org/${pub.doi}`}
                    target="_blank"
                    rel="noreferrer"
                    className="cursor-hover mt-5 inline-flex w-fit items-center gap-2 rounded-full border border-cyan/40 bg-cyan/10 px-4 py-2 font-mono text-xs font-semibold text-cyan transition hover:bg-cyan hover:text-bg"
                  >
                    {pub.link ? 'View Publication' : 'View DOI'} ↗
                  </a>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

