import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { profile } from '../data/resume';

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
}

export default function ResumeModal({ open, onClose }: ResumeModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-6"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Resume"
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-cyan/30 bg-[#0d1017] text-ink shadow-[0_0_60px_-15px_rgba(34,211,238,0.35)]"
          >
            {/* Top action bar */}
            <div className="flex items-center justify-between border-b border-white/10 bg-black/40 px-5 py-3.5">
              <div className="flex items-center gap-3">
                <span className="h-2.5 w-2.5 rounded-full bg-cyan shadow-[0_0_8px_var(--cyan)]" />
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-cyan">
                  Resume // {profile.name}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <a
                  href="/resume.pdf"
                  target="_blank"
                  rel="noreferrer"
                  className="cursor-hover rounded-full border border-white/15 px-3.5 py-1.5 font-mono text-xs text-dim transition hover:border-cyan/50 hover:text-cyan"
                >
                  Open tab ↗
                </a>
                <a
                  href="/resume.pdf"
                  download="Advithiya_Duddu_Resume.pdf"
                  className="cursor-hover rounded-full border border-cyan/40 bg-cyan/10 px-4 py-1.5 font-mono text-xs text-cyan transition hover:bg-cyan hover:text-bg"
                >
                  Download PDF
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close resume"
                  className="cursor-hover rounded-full border border-white/15 px-3 py-1.5 font-mono text-xs text-dim transition hover:border-white/40 hover:text-ink"
                >
                  ESC ✕
                </button>
              </div>
            </div>

            {/* Embedded PDF viewer */}
            <div className="flex-1 bg-neutral-900">
              <iframe
                src="/resume.pdf#view=FitH"
                title={`${profile.name} Resume`}
                className="h-full w-full border-0"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
