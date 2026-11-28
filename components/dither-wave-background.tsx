/**
 * Monochrome Bayer halftone with slowly rotating ripples and a pointer-warped
 * texture. Theme-aware: black ink on white paper, light ink on black paper.
 */
"use client";

import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";

export interface DitherWaveBackgroundProps {
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
  lightColor?: string;
  lightPaperColor?: string;
  darkColor?: string;
  darkPaperColor?: string;
  pixelSize?: number;
  density?: number;
  speed?: number;
  interactive?: boolean;
}

const VERTEX = `attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`;

const FRAGMENT = `
precision mediump float;
uniform vec2 uSize;
uniform float uCell;
uniform float uTime;
uniform vec3 uInkA;
uniform vec3 uInkB;
uniform vec4 uCalm;
uniform vec3 uMouse;
uniform float uBias;

float bayer2(vec2 a) { a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
float bayer4(vec2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }
float bayer8(vec2 a) { return bayer4(0.5 * a) * 0.25 + bayer2(a); }

void main() {
  vec2 cellCoord = floor(gl_FragCoord.xy / uCell);
  vec2 uv = (cellCoord * uCell) / uSize;
  float aspect = uSize.x / uSize.y;

  // Centre the field so the ripple reads as emanating from the hero.
  vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);

  if (uMouse.z > 0.001) {
    vec2 dm = p - vec2((uMouse.x - 0.5) * aspect, uMouse.y - 0.5);
    p += dm * exp(-dot(dm, dm) * 9.0) * 0.28 * uMouse.z;
  }

  // Very slow rotation keeps the texture alive without reading as a spinner.
  float a = uTime * 0.035;
  mat2 rot = mat2(cos(a), -sin(a), sin(a), cos(a));
  vec2 q = rot * p;

  float radius = length(q);
  float angle = atan(q.y, q.x);

  // Expanding, slightly warped rings replace the old drifting interference.
  float rings = sin(
    radius * 14.0 - uTime * 0.5 + 1.4 * sin(angle * 2.0 + uTime * 0.07)
  );
  float sweep = sin(q.y * 6.0 + uTime * 0.2);
  float shear = cos(q.x * 9.0 - q.y * 5.0 - uTime * 0.14);

  float v = uBias + 0.17 * rings + 0.09 * sweep + 0.04 * shear;

  if (uCalm.z > 0.0) {
    vec2 d = vec2((uv.x - uCalm.x) / uCalm.z, (uv.y - uCalm.y) / uCalm.w);
    v += 2.0 * (1.0 - smoothstep(0.75, 1.0, length(d)));
  }

  float threshold = bayer8(cellCoord);
  vec3 ink = v > threshold ? uInkA : uInkB;
  gl_FragColor = vec4(ink, 1.0);
}
`;

const parseHexRgb = (
  value: string,
  fallback: string
): [number, number, number] => {
  const hex = /^#[0-9a-f]{6}$/i.test(value) ? value : fallback;
  return [
    Number.parseInt(hex.slice(1, 3), 16) / 255,
    Number.parseInt(hex.slice(3, 5), 16) / 255,
    Number.parseInt(hex.slice(5, 7), 16) / 255,
  ];
};

const DitherWaveBackground = ({
  children,
  className = "",
  style,
  lightColor = "#0a0a0a",
  lightPaperColor = "#ffffff",
  darkColor = "#d4d4d8",
  darkPaperColor = "#09090a",
  pixelSize = 2.5,
  density = 0.42,
  speed = 1,
  interactive = true,
}: DitherWaveBackgroundProps) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === "dark";
  const activeColor = isDark ? darkColor : lightColor;
  const activePaperColor = isDark ? darkPaperColor : lightPaperColor;

  const uniformsRef = useRef<{
    gl: WebGLRenderingContext;
    inkA: WebGLUniformLocation | null;
    inkB: WebGLUniformLocation | null;
    draw: () => void;
  } | null>(null);

  // Read the latest palette inside the WebGL effect without making theme
  // changes tear down and rebuild the whole context.
  const colorsRef = useRef({ ink: activeColor, paper: activePaperColor });
  colorsRef.current = { ink: activeColor, paper: activePaperColor };

  // Update theme colors smoothly without recreating the WebGL context
  useEffect(() => {
    const state = uniformsRef.current;
    if (!state) {
      return;
    }
    state.gl.uniform3fv(state.inkA, parseHexRgb(activeColor, "#ffffff"));
    state.gl.uniform3fv(state.inkB, parseHexRgb(activePaperColor, "#ffffff"));
    state.draw();
  }, [activeColor, activePaperColor]);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) {
      return;
    }

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      powerPreference: "low-power",
      stencil: false,
    });
    if (!gl) {
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      return;
    }

    const shaders: WebGLShader[] = [];
    const dispose = () => {
      for (const shader of shaders) {
        gl.deleteShader(shader);
      }
      gl.deleteProgram(program);
    };

    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, FRAGMENT],
    ] as const) {
      const shader = gl.createShader(type);
      if (!shader) {
        dispose();
        return;
      }
      shaders.push(shader);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        dispose();
        return;
      }
      gl.attachShader(program, shader);
    }

    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      dispose();
      return;
    }

    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );

    const position = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const sizeUniform = uniform("uSize");
    const cellUniform = uniform("uCell");
    const timeUniform = uniform("uTime");
    const mouseUniform = uniform("uMouse");
    const inkAUniform = uniform("uInkA");
    const inkBUniform = uniform("uInkB");

    const initialColors = colorsRef.current;
    gl.uniform3fv(inkAUniform, parseHexRgb(initialColors.ink, "#ffffff"));
    gl.uniform3fv(inkBUniform, parseHexRgb(initialColors.paper, "#ffffff"));
    gl.uniform4f(uniform("uCalm"), 0, 0, 0, 0);
    gl.uniform1f(
      uniform("uBias"),
      Number.isFinite(density) ? Math.max(0, Math.min(1, density)) : 0.56
    );

    const cellSize = Number.isFinite(pixelSize) ? Math.max(1, pixelSize) : 2.5;
    const timeScale = Number.isFinite(speed) ? Math.max(0, speed) : 1;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = matchMedia("(hover: hover) and (pointer: fine)");

    const mouse = {
      strength: 0,
      targetStrength: 0,
      targetX: 0.5,
      targetY: 0.5,
      x: 0.5,
      y: 0.5,
    };

    let elapsed = 0;
    let visible = false;
    let rafId: number | null = null;
    let lastFrame: number | null = null;
    let lastDraw = 0;
    let inside = false;
    // The texture drifts slowly, so 30fps is visually identical while
    // halving GPU work compared to an uncapped rAF loop.
    const frameInterval = 1000 / 30;

    const draw = () => {
      gl.uniform1f(timeUniform, elapsed);
      gl.uniform3f(mouseUniform, mouse.x, mouse.y, mouse.strength);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    uniformsRef.current = {
      draw,
      gl,
      inkA: inkAUniform,
      inkB: inkBUniform,
    };

    const tick = (now: number) => {
      const prev = lastFrame ?? now;
      const dt = Math.min(0.064, Math.max(0, (now - prev) / 1000));
      lastFrame = now;

      elapsed += dt * timeScale;

      const posEase = 1 - Math.exp(-8 * dt);
      const strengthEase = 1 - Math.exp(-(inside ? 8 : 5) * dt);
      mouse.x += (mouse.targetX - mouse.x) * posEase;
      mouse.y += (mouse.targetY - mouse.y) * posEase;
      mouse.strength += (mouse.targetStrength - mouse.strength) * strengthEase;

      if (now - lastDraw >= frameInterval) {
        lastDraw = now;
        draw();
      }

      if (visible && !document.hidden && !motion.matches) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
        lastFrame = null;
      }
    };

    const syncRunning = () => {
      const shouldRun = visible && !document.hidden && !motion.matches;
      if (shouldRun && rafId === null) {
        lastFrame = null;
        rafId = requestAnimationFrame(tick);
      } else if (!shouldRun && rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
        lastFrame = null;
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (
        !interactive ||
        motion.matches ||
        !pointer.matches ||
        event.pointerType === "touch"
      ) {
        return;
      }
      const rect = host.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) {
        return;
      }
      const x = (event.clientX - rect.left) / rect.width;
      const y = 1 - (event.clientY - rect.top) / rect.height;
      const nextInside = x >= 0 && x <= 1 && y >= 0 && y <= 1;
      inside = nextInside;
      mouse.targetStrength = inside ? 1 : 0;
      if (inside) {
        mouse.targetX = x;
        mouse.targetY = y;
      }
    };

    const resetPointer = () => {
      inside = false;
      mouse.strength = 0;
      mouse.targetStrength = 0;
      draw();
      syncRunning();
    };

    const resize = () => {
      // The background is a coarse halftone grid; 1.5x DPR stays crisp
      // while avoiding a full 2x fragment workload on retina screens.
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(host.clientWidth * dpr));
      canvas.height = Math.max(1, Math.round(host.clientHeight * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(sizeUniform, canvas.width, canvas.height);
      gl.uniform1f(cellUniform, cellSize * dpr);
      draw();
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    resize();

    const intersection = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      syncRunning();
    });
    intersection.observe(host);

    canvas.style.opacity = motion.matches ? "1" : "0";
    if (!motion.matches) {
      requestAnimationFrame(() => {
        canvas.style.transition =
          "opacity 900ms cubic-bezier(0.22, 1, 0.36, 1)";
        canvas.style.opacity = "1";
      });
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("blur", resetPointer);
    document.addEventListener("visibilitychange", resetPointer);
    motion.addEventListener("change", resetPointer);
    pointer.addEventListener("change", resetPointer);

    return () => {
      uniformsRef.current = null;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
      resizeObserver.disconnect();
      intersection.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("blur", resetPointer);
      document.removeEventListener("visibilitychange", resetPointer);
      motion.removeEventListener("change", resetPointer);
      pointer.removeEventListener("change", resetPointer);
      gl.deleteBuffer(buffer);
      dispose();
    };
  }, [pixelSize, density, speed, interactive]);

  return (
    <div
      ref={hostRef}
      className={`relative isolate h-full w-full overflow-hidden bg-background ${className}`}
      style={style}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
      {children ? (
        <div className="relative z-10 h-full w-full">{children}</div>
      ) : null}
    </div>
  );
};

export default DitherWaveBackground;
