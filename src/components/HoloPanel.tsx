import type { ReactNode } from 'react';

export default function HoloPanel({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <div className="holo-panel scanlines" role="dialog" aria-label={title}>
      <div className="close-hit cursor-hover" onClick={onClose} title="close">✕</div>
      <h2>{title}</h2>
      {children}
    </div>
  );
}
