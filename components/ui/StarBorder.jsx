'use client';

import { useEffect, useRef } from 'react';
import './StarBorder.css';

const THEMES = {
  dark: {
    surface: '#0c0c0f',
    text: '#fafafa',
    track: 'rgba(147, 197, 253, 0.2)',
    light: '#ffffff',
    trail: '#38bdf8',
    outerGlow: '#3b82f6',
  },
  light: {
    surface: '#1d4ed8',
    text: '#ffffff',
    track: 'rgba(30, 58, 138, 0.34)',
    light: '#ffffff',
    trail: '#2563eb',
    outerGlow: '#1d4ed8',
  },
};

const HOVERS = ['lap', 'brighten', 'reveal', 'none'];
const BLEED = 48;
const LAP = 1.05;
const TAU = Math.PI * 2;
const WHITE = [255, 255, 255];

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const wrap = (value, total) => ((value % total) + total) % total;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2);
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const rgba = (rgb, alpha) =>
  `rgba(${Math.round(rgb[0])}, ${Math.round(rgb[1])}, ${Math.round(rgb[2])}, ${clamp(alpha, 0, 1).toFixed(3)})`;

let colorContext = null;

const toRgb = (color) => {
  colorContext = colorContext ?? document.createElement('canvas').getContext('2d');
  if (!colorContext) return WHITE;
  colorContext.fillStyle = '#000000';
  colorContext.fillStyle = color;
  const value = String(colorContext.fillStyle);
  if (value.startsWith('#')) {
    const hex = parseInt(value.slice(1, 7), 16);
    return [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255];
  }
  const parts = value.match(/[\d.]+/g)?.map(Number) ?? WHITE;
  return [parts[0], parts[1], parts[2]];
};

const outline = (width, height, radius) => {
  const r = Math.max(0, Math.min(radius, width / 2, height / 2));
  const arc = (Math.PI * r) / 2;
  const across = Math.max(0, width - 2 * r);
  const down = Math.max(0, height - 2 * r);
  const segments = [
    { length: across, x: r, y: 0, dx: 1, dy: 0, angle: null },
    { length: arc, x: width - r, y: r, dx: 0, dy: 0, angle: -Math.PI / 2 },
    { length: down, x: width, y: r, dx: 0, dy: 1, angle: null },
    { length: arc, x: width - r, y: height - r, dx: 0, dy: 0, angle: 0 },
    { length: across, x: width - r, y: height, dx: -1, dy: 0, angle: null },
    { length: arc, x: r, y: height - r, dx: 0, dy: 0, angle: Math.PI / 2 },
    { length: down, x: 0, y: height - r, dx: 0, dy: -1, angle: null },
    { length: arc, x: r, y: r, dx: 0, dy: 0, angle: Math.PI },
  ];
  return {
    r,
    segments,
    total: Math.max(
      1,
      segments.reduce((sum, segment) => sum + segment.length, 0)
    ),
  };
};

const pointAt = (shape, distance, point) => {
  let s = wrap(distance, shape.total);
  for (const segment of shape.segments) {
    if (segment.length > 0 && s <= segment.length) {
      if (segment.angle === null) {
        point.x = segment.x + segment.dx * s;
        point.y = segment.y + segment.dy * s;
        point.nx = segment.dy;
        point.ny = -segment.dx;
      } else {
        const angle = segment.angle + s / shape.r;
        point.nx = Math.cos(angle);
        point.ny = Math.sin(angle);
        point.x = segment.x + point.nx * shape.r;
        point.y = segment.y + point.ny * shape.r;
      }
      return point;
    }
    s -= segment.length;
  }
  return point;
};

const project = (shape, px, py) => {
  let best = Infinity;
  let found = 0;
  let offset = 0;
  shape.segments.forEach((segment) => {
    if (segment.length > 0) {
      let s = 0;
      let x = 0;
      let y = 0;
      if (segment.angle === null) {
        s = clamp((px - segment.x) * segment.dx + (py - segment.y) * segment.dy, 0, segment.length);
        x = segment.x + segment.dx * s;
        y = segment.y + segment.dy * s;
      } else {
        let angle = wrap(Math.atan2(py - segment.y, px - segment.x) - segment.angle, TAU);
        if (angle > Math.PI / 2) angle = angle > Math.PI * 1.25 ? 0 : Math.PI / 2;
        s = angle * shape.r;
        x = segment.x + Math.cos(segment.angle + angle) * shape.r;
        y = segment.y + Math.sin(segment.angle + angle) * shape.r;
      }
      const distance = (px - x) ** 2 + (py - y) ** 2;
      if (distance < best) {
        best = distance;
        found = offset + s;
      }
    }
    offset += segment.length;
  });
  return found;
};

/**
 * Draws a crisp four-point star with elongated horizontal/vertical rays,
 * a bright white luminous core, and a clean blue outer bloom (never a dark dot).
 */
const drawFourPointStar = (ctx, x, y, outerRgb, trailRgb, intensity, twinkle, glowAmount, thickness, isLight) => {
  const pulse = clamp(intensity * (0.9 + 0.16 * twinkle), 0, 1.4);
  if (pulse <= 0.01) return;

  const bloomRadius = 15 + 8 * glowAmount; // 14-23px soft blue outer bloom

  // 1. Soft cobalt / icy-blue outer halo (zero dark muddy shadows)
  const halo = ctx.createRadialGradient(x, y, 0, x, y, bloomRadius);
  halo.addColorStop(0, rgba(outerRgb, (isLight ? 0.65 : 0.56) * pulse));
  halo.addColorStop(0.32, rgba(trailRgb, (isLight ? 0.34 : 0.28) * pulse));
  halo.addColorStop(0.68, rgba(outerRgb, 0.09 * pulse));
  halo.addColorStop(1, rgba(outerRgb, 0));
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, y, bloomRadius, 0, TAU);
  ctx.fill();

  // 2. Subtle elongated horizontal & vertical light rays
  const raySpan = (10 + 4.5 * glowAmount) * (0.88 + 0.16 * twinkle);
  const rayThickness = Math.max(0.95, thickness * 0.62);

  const hGrad = ctx.createLinearGradient(x - raySpan, y, x + raySpan, y);
  hGrad.addColorStop(0, rgba(trailRgb, 0));
  hGrad.addColorStop(0.28, rgba(trailRgb, 0.5 * pulse));
  hGrad.addColorStop(0.5, rgba(WHITE, Math.min(1, 0.98 * pulse)));
  hGrad.addColorStop(0.72, rgba(trailRgb, 0.5 * pulse));
  hGrad.addColorStop(1, rgba(trailRgb, 0));
  ctx.strokeStyle = hGrad;
  ctx.lineWidth = rayThickness;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - raySpan, y);
  ctx.lineTo(x + raySpan, y);
  ctx.stroke();

  const vGrad = ctx.createLinearGradient(x, y - raySpan, x, y + raySpan);
  vGrad.addColorStop(0, rgba(trailRgb, 0));
  vGrad.addColorStop(0.28, rgba(trailRgb, 0.5 * pulse));
  vGrad.addColorStop(0.5, rgba(WHITE, Math.min(1, 0.98 * pulse)));
  vGrad.addColorStop(0.72, rgba(trailRgb, 0.5 * pulse));
  vGrad.addColorStop(1, rgba(trailRgb, 0));
  ctx.strokeStyle = vGrad;
  ctx.beginPath();
  ctx.moveTo(x, y - raySpan);
  ctx.lineTo(x, y + raySpan);
  ctx.stroke();

  // 3. Crisp concave 4-point star silhouette (10-14px tip-to-tip)
  const arm = (5.4 + 1.8 * glowAmount) * (0.9 + 0.12 * twinkle);
  const waist = arm * 0.24;

  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, -arm);
  ctx.quadraticCurveTo(waist * 0.5, -waist * 0.5, arm, 0);
  ctx.quadraticCurveTo(waist * 0.5, waist * 0.5, 0, arm);
  ctx.quadraticCurveTo(-waist * 0.5, waist * 0.5, -arm, 0);
  ctx.quadraticCurveTo(-waist * 0.5, -waist * 0.5, 0, -arm);
  ctx.closePath();

  const starFill = ctx.createRadialGradient(0, 0, 0, 0, 0, arm);
  starFill.addColorStop(0, rgba(WHITE, 1));
  starFill.addColorStop(0.45, rgba(WHITE, 0.94));
  starFill.addColorStop(1, rgba(isLight ? trailRgb : WHITE, 0.72));
  ctx.fillStyle = starFill;
  ctx.fill();

  // Thin crisp blue rim around star in light mode for razor contrast against pale canvas
  if (isLight) {
    ctx.strokeStyle = rgba(outerRgb, 0.42 * pulse);
    ctx.lineWidth = 0.7;
    ctx.stroke();
  }
  ctx.restore();

  // 4. Luminous white inner core (3-4px diameter)
  const coreRadius = 2.0 + 0.5 * glowAmount;
  const coreGrad = ctx.createRadialGradient(x, y, 0, x, y, coreRadius * 1.45);
  coreGrad.addColorStop(0, rgba(WHITE, 1));
  coreGrad.addColorStop(0.65, rgba(WHITE, 0.95));
  coreGrad.addColorStop(1, rgba(trailRgb, 0));
  ctx.fillStyle = coreGrad;
  ctx.beginPath();
  ctx.arc(x, y, coreRadius * 1.45, 0, TAU);
  ctx.fill();
};

const StarBorder = ({
  as: Component = 'button',
  children,
  className = '',
  style = undefined,
  color = undefined,
  trailColor = undefined,
  outerGlowColor = undefined,
  duration = 5.5,
  thickness = 1.75,
  radius = 14,
  trailLength = 0.22,
  stars = 1,
  glow = 0.85,
  sparkle = false,
  direction = 'clockwise',
  hover = 'brighten',
  clickPulse = true,
  theme = 'dark',
  backgroundColor = undefined,
  textColor = undefined,
  borderColor = undefined,
  ...rest
}) => {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const wakeRef = useRef(null);
  const palette = THEMES[theme] ?? THEMES.dark;
  const settings = {
    light: theme === 'light',
    color: color ?? palette.light,
    trailColor: trailColor ?? palette.trail,
    outerGlowColor: outerGlowColor ?? palette.outerGlow,
    duration: Math.max(0.5, duration),
    thickness: clamp(thickness, 1, 3),
    radius: Math.max(0, radius),
    trailLength: clamp(trailLength, 0.08, 0.45),
    stars: clamp(Math.round(stars), 1, 4),
    glow: clamp(glow, 0, 1.2),
    sparkle,
    direction: direction === 'counterclockwise' ? -1 : 1,
    hover: HOVERS.includes(hover) ? hover : 'brighten',
    clickPulse,
  };
  const settingsRef = useRef(settings);

  useEffect(() => {
    settingsRef.current = settings;
    wakeRef.current?.();
  });

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!root || !canvas || !ctx) return undefined;

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const point = { x: 0, y: 0, nx: 0, ny: -1 };
    const state = {
      width: 0,
      height: 0,
      dpr: 1,
      phase: 0,
      velocity: 0,
      motion: 0,
      lap: -1,
      time: 0,
      reveal: 1,
      boost: 0,
      flash: 0,
      hovered: false,
      focused: false,
      pointerX: 0,
      pointerY: 0,
      visible: true,
    };
    const pulses = [];
    const colors = { key: '', head: WHITE, tail: WHITE, outer: WHITE };
    let raf = 0;
    let last = performance.now();
    let alive = true;
    let resizePending = false;

    const applyMeasure = () => {
      state.width = root.offsetWidth;
      state.height = root.offsetHeight;
      state.dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round((state.width + BLEED * 2) * state.dpr));
      canvas.height = Math.max(1, Math.round((state.height + BLEED * 2) * state.dpr));
    };

    const measure = () => {
      resizePending = true;
      wake();
    };

    const local = (event) => {
      const rect = root.getBoundingClientRect();
      const scaleX = rect.width ? state.width / rect.width : 1;
      const scaleY = rect.height ? state.height / rect.height : 1;
      return [(event.clientX - rect.left) * scaleX, (event.clientY - rect.top) * scaleY];
    };

    const shapeFor = (s) =>
      outline(
        Math.max(1, state.width - s.thickness),
        Math.max(1, state.height - s.thickness),
        s.radius - s.thickness / 2
      );

    const strokeSeg = (x1, y1, x2, y2, width, strokeStyle) => {
      ctx.lineWidth = width;
      ctx.strokeStyle = strokeStyle;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    };

    const drawTrail = (s, shape, head, length, sign, intensity) => {
      if (length < 1 || intensity <= 0) return;
      const steps = clamp(Math.ceil(length / 2.2), 4, 96);
      pointAt(shape, head, point);
      let px = point.x;
      let py = point.y;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      for (let i = 1; i <= steps; i++) {
        pointAt(shape, head - sign * length * (i / steps), point);
        const u = 1 - (i - 0.5) / steps;
        const fade = u * u * intensity;

        // Clean electric-blue / cobalt outer ribbon (no black shadow)
        strokeSeg(
          px,
          py,
          point.x,
          point.y,
          s.thickness + 4.5 * s.glow,
          rgba(colors.outer, fade * (s.light ? 0.34 : 0.26) * s.glow)
        );

        // Saturated electric blue / cyan mid trail transitioning smoothly to bright white near the star head
        const midColor = mix(colors.tail, WHITE, Math.pow(u, 4.5) * 0.92);
        strokeSeg(
          px,
          py,
          point.x,
          point.y,
          s.thickness + (u > 0.72 ? 0.55 : 0),
          rgba(midColor, clamp(fade * (s.light ? 1.1 : 1.05), 0, 1))
        );

        px = point.x;
        py = point.y;
      }
    };

    const draw = (base, shape) => {
      const s =
        state.boost > 0.001
          ? { ...base, glow: Math.min(1.3, base.glow + 0.32 * state.boost) }
          : base;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (state.width < 2 || state.height < 2) return;

      const offset = (BLEED + s.thickness / 2) * state.dpr;
      ctx.setTransform(state.dpr, 0, 0, state.dpr, offset, offset);
      // Use source-over in both themes for razor-sharp white cores and crisp cobalt/cyan trails
      ctx.globalCompositeOperation = 'source-over';

      const total = shape.total;
      const spacing = total / s.stars;
      const sign = s.direction;
      const trailLen = total * s.trailLength;
      const intensity = state.reveal * (1 + 0.28 * state.boost + 0.45 * state.flash);

      // Subtle restrained pulse ring on click
      const ring = state.flash * (s.light ? 0.3 : 0.28);
      if (ring > 0.01) {
        ctx.lineWidth = s.thickness + 1.5;
        ctx.strokeStyle = rgba(colors.outer, ring);
        ctx.beginPath();
        ctx.roundRect(
          0,
          0,
          Math.max(1, state.width - s.thickness),
          Math.max(1, state.height - s.thickness),
          Math.max(0, shape.r)
        );
        ctx.stroke();
      }

      // Draw fading perimeter trail behind each star
      for (let i = 0; i < s.stars; i++) {
        const head = state.phase + i * spacing;
        drawTrail(s, shape, head, Math.min(trailLen, spacing * 0.85), sign, Math.min(1.15, intensity));
      }

      // Expanding click pulse wave
      pulses.forEach((pulse) => {
        const progress = pulse.age / 0.62;
        const fade = (1 - progress) ** 2;
        const travel = (total / 2) * (1 - (1 - Math.min(1, pulse.age / 0.48)) ** 2);
        const tail = Math.min(travel, total * 0.14);
        [1, -1].forEach((way) => {
          const front = pulse.origin + way * travel;
          drawTrail(s, shape, front, tail, way, fade * 0.72);
        });
      });

      // Draw shining four-point star on top of trail head
      for (let i = 0; i < s.stars; i++) {
        pointAt(shape, state.phase + i * spacing, point);
        const twinkle =
          0.5 + 0.5 * Math.sin(state.time * 3.8 + i * 2.1) * Math.sin(state.time * 1.9 + i);
        drawFourPointStar(
          ctx,
          point.x,
          point.y,
          colors.outer,
          colors.tail,
          intensity,
          twinkle,
          s.glow,
          s.thickness,
          s.light
        );
      }
    };

    const frame = (now) => {
      raf = 0;
      if (resizePending) {
        resizePending = false;
        applyMeasure();
      }
      if (!alive) return;

      const s = settingsRef.current;
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      state.time += dt;

      const key = `${s.color}|${s.trailColor}|${s.outerGlowColor}`;
      if (key !== colors.key) {
        colors.key = key;
        colors.head = toRgb(s.color);
        colors.tail = toRgb(s.trailColor);
        colors.outer = toRgb(s.outerGlowColor);
      }

      const shape = shapeFor(s);
      const total = shape.total;
      const engaged = state.hovered || state.focused;
      const cruise = reduce ? 0 : (s.direction * total) / s.duration;

      const revealTarget = s.hover === 'reveal' && !engaged ? 0 : 1;
      state.reveal += (revealTarget - state.reveal) * (1 - Math.exp(-dt / 0.22));
      const boostTarget = engaged && s.hover !== 'none' ? 1 : 0;
      state.boost += (boostTarget - state.boost) * (1 - Math.exp(-dt / 0.22));
      state.flash *= Math.exp(-dt / 0.28);

      state.velocity += (cruise - state.velocity) * (1 - Math.exp(-dt / 0.35));
      let extra = 0;
      if (state.lap >= 0) {
        const before = ease(Math.min(1, state.lap / LAP));
        state.lap += dt;
        extra = (ease(Math.min(1, state.lap / LAP)) - before) * total * s.direction;
        if (state.lap >= LAP) state.lap = -1;
      }
      state.motion = state.velocity + extra / dt;
      state.phase = wrap(state.phase + state.velocity * dt + extra, total);

      for (let i = pulses.length - 1; i >= 0; i--) {
        pulses[i].age += dt;
        if (pulses[i].age >= 0.62) pulses.splice(i, 1);
      }

      draw(s, shape);

      const settling =
        Math.abs(revealTarget - state.reveal) > 0.002 ||
        Math.abs(boostTarget - state.boost) > 0.002 ||
        state.flash > 0.01 ||
        pulses.length > 0;
      const moving = Math.abs(state.motion) > 0.05 || cruise !== 0 || state.lap >= 0;
      const showing = state.reveal > 0.002 || revealTarget > 0;
      if (state.visible && (settling || (moving && showing) || state.hovered)) {
        raf = requestAnimationFrame(frame);
      }
    };

    const wake = () => {
      if (raf || !alive || !state.visible) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    wakeRef.current = wake;

    const onEnter = (event) => {
      const s = settingsRef.current;
      [state.pointerX, state.pointerY] = local(event);
      state.hovered = true;
      if (s.hover === 'reveal' && state.reveal < 0.15) {
        state.phase = project(shapeFor(s), state.pointerX - s.thickness / 2, state.pointerY - s.thickness / 2);
      }
      if (s.hover === 'lap' && state.lap < 0 && !reduce) state.lap = 0;
      wake();
    };
    const onLeave = () => {
      state.hovered = false;
      wake();
    };
    const pulse = (origin) => {
      if (!settingsRef.current.clickPulse) return;
      pulses.push({ origin, age: 0 });
      if (pulses.length > 3) pulses.shift();
      state.flash = 0.9;
      wake();
    };
    const onDown = (event) => {
      if (event.button !== 0 && event.pointerType === 'mouse') return;
      const s = settingsRef.current;
      const [x, y] = local(event);
      pulse(project(shapeFor(s), x - s.thickness / 2, y - s.thickness / 2));
    };
    const onClick = (event) => {
      if (event.detail === 0) pulse(state.phase);
    };
    const onFocus = () => {
      state.focused = root.matches(':focus-visible');
      wake();
    };
    const onBlur = () => {
      state.focused = false;
      wake();
    };

    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(root);
    const visibility = new IntersectionObserver((entries) => {
      state.visible = entries.some((entry) => entry.isIntersecting);
      if (state.visible) wake();
    });
    visibility.observe(root);
    root.addEventListener('pointerenter', onEnter);
    root.addEventListener('pointerleave', onLeave);
    root.addEventListener('pointerdown', onDown);
    root.addEventListener('click', onClick);
    root.addEventListener('focus', onFocus);
    root.addEventListener('blur', onBlur);
    measure();

    return () => {
      alive = false;
      wakeRef.current = null;
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      visibility.disconnect();
      root.removeEventListener('pointerenter', onEnter);
      root.removeEventListener('pointerleave', onLeave);
      root.removeEventListener('pointerdown', onDown);
      root.removeEventListener('click', onClick);
      root.removeEventListener('focus', onFocus);
      root.removeEventListener('blur', onBlur);
    };
  }, []);

  return (
    <Component
      ref={rootRef}
      className={`star-border${className ? ` ${className}` : ''}`}
      style={{
        '--star-border-radius': `${settings.radius}px`,
        '--star-border-thickness': `${settings.thickness}px`,
        '--star-border-surface': backgroundColor ?? palette.surface,
        '--star-border-text': textColor ?? palette.text,
        '--star-border-track': borderColor ?? palette.track,
        ...style,
      }}
      {...(Component === 'button' && rest.type === undefined ? { type: 'button' } : null)}
      {...rest}
    >
      <canvas ref={canvasRef} className="star-border__light" aria-hidden="true" />
      {children}
    </Component>
  );
};

export default StarBorder;
