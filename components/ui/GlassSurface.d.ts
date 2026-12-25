import type { CSSProperties, ReactNode } from 'react';

export interface GlassSurfaceProps {
  children?: ReactNode;
  width?: number | string;
  height?: number | string;
  borderRadius?: number;
  borderWidth?: number;
  brightness?: number;
  opacity?: number;
  blur?: number;
  displace?: number;
  backgroundOpacity?: number;
  saturation?: number;
  distortionScale?: number;
  redOffset?: number;
  greenOffset?: number;
  blueOffset?: number;
  xChannel?: 'R' | 'G' | 'B' | 'A';
  yChannel?: 'R' | 'G' | 'B' | 'A';
  mixBlendMode?: CSSProperties['mixBlendMode'];
  refraction?: boolean;
  renderer?: 'auto' | 'svg' | 'webgl' | 'mirror';
  backdrop?: unknown;
  shape?: string;
  className?: string;
  style?: CSSProperties;
}

declare const GlassSurface: React.FC<GlassSurfaceProps>;
export default GlassSurface;
