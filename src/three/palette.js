export const PALETTE = {
  cyan: 0x00f0ff,
  pink: 0xff00aa,
  purple: 0x9d00ff,
  amber: 0xff9d00,
  bg: 0x050507,
};

export const PALETTE_HEX = {
  cyan: '#00F0FF',
  pink: '#FF00AA',
  purple: '#9D00FF',
  amber: '#FF9D00',
  bg: '#050507',
};

export function detectPerformanceTier() {
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const cores = (typeof navigator !== 'undefined' && navigator.hardwareConcurrency) || 4;
  const isMobile = typeof navigator !== 'undefined' && /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);

  let lowEnd = cores <= 4 || isMobile;

  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (gl) {
      const info = gl.getExtension('WEBGL_debug_renderer_info');
      if (info) {
        const renderer = gl.getParameter(info.UNMASKED_RENDERER_WEBGL) || '';
        if (/SwiftShader|Software|llvmpipe/i.test(renderer)) lowEnd = true;
      }
    } else {
      lowEnd = true;
    }
  } catch {
    // ignore, keep heuristic result
  }

  return {
    lowEnd,
    reducedMotion,
    bloom: !lowEnd,
    particleScale: lowEnd ? 0.5 : 1,
  };
}
