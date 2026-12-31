import { Component, useMemo, useState, type ReactNode, type RefObject } from 'react';
import { Canvas } from '@react-three/fiber';
import { ToothScene } from './ToothScene';

function detectWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl')),
    );
  } catch {
    return false;
  }
}

class SceneErrorBoundary extends Component<
  { children: ReactNode; onFail: () => void },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onFail();
  }

  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

/** SVG fallback used when WebGL is unavailable or the 3D scene fails to mount. */
function FallbackTooth() {
  return (
    <svg
      className="hero-fallback-tooth"
      viewBox="0 0 220 300"
      role="img"
      aria-label="3D tooth that turns and gets cleaned as you scroll"
    >
      <defs>
        <linearGradient id="toothFill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.55" stopColor="#eef3f9" />
          <stop offset="1" stopColor="#c9d8ea" />
        </linearGradient>
        <radialGradient id="toothShine" cx="0.36" cy="0.3" r="0.5">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path
        d="M110 66c-16-14-38-21-56-14-25 11-36 36-33 62 4 24 17 36 21 58 4 22 7 40 19 43 13 3 18-15 22-36 4-15 9-27 27-27s23 12 27 27c4 21 9 39 22 36 12-3 15-21 19-43 4-22 17-34 21-58 3-26-8-51-33-62-18-7-40 0-56 14Z"
        fill="url(#toothFill)"
        stroke="#dbe5f0"
        strokeWidth="2"
      />
      <ellipse cx="88" cy="100" rx="38" ry="46" fill="url(#toothShine)" />
      <g className="hero-fallback-plaque">
        <circle cx="84" cy="86" r="7" />
        <circle cx="128" cy="76" r="6" />
        <circle cx="110" cy="116" r="9" />
        <circle cx="146" cy="120" r="6" />
        <circle cx="64" cy="126" r="6" />
        <circle cx="92" cy="144" r="5" />
      </g>
    </svg>
  );
}

interface ToothCanvasProps {
  progress: RefObject<number>;
}

export function ToothCanvas({ progress }: ToothCanvasProps) {
  const webgl = useMemo(detectWebGL, []);
  const [failed, setFailed] = useState(false);

  if (!webgl || failed) return <FallbackTooth />;

  return (
    <SceneErrorBoundary onFail={() => setFailed(true)}>
      <Canvas
        camera={{ position: [0, 0.02, 6.7], fov: 30 }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        style={{ pointerEvents: 'none' }}
        aria-hidden="true"
      >
        <ToothScene progress={progress} />
      </Canvas>
    </SceneErrorBoundary>
  );
}
