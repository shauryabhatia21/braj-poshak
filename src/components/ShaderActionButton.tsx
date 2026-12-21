"use client";

import React, { useEffect, useRef, useState } from "react";

type Variant = "dark" | "cream";

interface BaseProps {
  variant?: Variant;
  useWebGL?: boolean;
  className?: string;
  children: React.ReactNode;
  ariaLabel?: string;
}

type ButtonProps = BaseProps & {
  href?: undefined;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
};

type AnchorProps = BaseProps & {
  href: string;
  target?: string;
  rel?: string;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
};

export type ShaderActionButtonProps = ButtonProps | AnchorProps;

const VERT_SRC = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision highp float;
varying vec2 vUv;
uniform vec2 uRes;
uniform float uTime;
uniform float uHover;
uniform float uVariant; // 0.0 = dark, 1.0 = cream

float boxSD(vec2 p, vec2 b, float r) {
  vec2 d = abs(p) - b + vec2(r);
  return min(max(d.x, d.y), 0.0) + length(max(d, 0.0)) - r;
}

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  vec2 aspect = vec2(uRes.x / max(uRes.y, 1.0), 1.0);
  vec2 p = (vUv - 0.5) * aspect;
  vec2 halfSize = vec2(aspect.x * 0.495, 0.495);
  float radius = halfSize.y;

  float sd = boxSD(p, halfSize, radius);
  float mask = smoothstep(0.025, -0.025, sd);
  float rim = smoothstep(0.06, 0.0, abs(sd)) * (0.42 + 0.58 * uHover);

  // Diagonal raking light rays
  float diag = vUv.x * 1.35 + vUv.y * 0.65;
  float sweepA = pow(max(0.0, sin(diag * 7.5 - uTime * (1.1 + uHover * 0.8))), 6.0);
  float sweepB = pow(max(0.0, sin(diag * 13.0 - uTime * 1.7 + 1.8)), 8.0);
  float rays = (sweepA * 0.55 + sweepB * 0.45) * (0.35 + 0.75 * uHover);

  // Twinkling star motes
  vec2 grid = vUv * vec2(18.0, 5.0);
  vec2 id = floor(grid);
  vec2 f = fract(grid) - 0.5;
  float rnd = hash(id);
  float twinkle = 0.5 + 0.5 * sin(uTime * (2.4 + rnd * 3.0) + rnd * 6.2831);
  float starDist = length(f - (vec2(hash(id + 3.1), hash(id + 7.4)) - 0.5) * 0.55);
  float mote = smoothstep(0.24, 0.02, starDist) * twinkle * step(0.45, rnd) * (0.45 + 0.65 * uHover);

  // Base palettes: Dark (Obsidian + Deep Burgundy) vs Cream (Mocha Cream + Cosmic Latte)
  vec3 darkBase = mix(vec3(0.075, 0.040, 0.052), vec3(0.447, 0.184, 0.216), vUv.y * 0.65 + 0.18 * uHover);
  vec3 darkRay = vec3(0.910, 0.863, 0.776);
  vec3 darkRim = vec3(0.718, 0.659, 0.604);

  vec3 creamBase = mix(vec3(0.875, 0.816, 0.710), vec3(0.945, 0.902, 0.824), vUv.y + 0.12 * uHover);
  vec3 creamRay = vec3(1.0, 0.98, 0.93);
  vec3 creamRim = vec3(0.447, 0.184, 0.216);

  vec3 baseCol = mix(darkBase, creamBase, uVariant);
  vec3 rayCol = mix(darkRay, creamRay, uVariant);
  vec3 rimCol = mix(darkRim, creamRim, uVariant);

  vec3 color = baseCol + rayCol * rays * 0.42 + rayCol * mote * 0.65 + rimCol * rim * 0.55;
  gl_FragColor = vec4(color * mask, mask);
}
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function ShaderActionButton(props: ShaderActionButtonProps) {
  const {
    variant = "dark",
    useWebGL = true,
    className = "",
    children,
    ariaLabel,
  } = props;

  const hostRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hoverTargetRef = useRef(0);
  const [webglActive, setWebglActive] = useState(useWebGL);

  useEffect(() => {
    setWebglActive(useWebGL);
  }, [useWebGL]);

  useEffect(() => {
    if (!webglActive) return;
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: true,
      depth: false,
      premultipliedAlpha: true,
    });
    if (!gl) {
      setWebglActive(false);
      return;
    }

    const vert = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const frag = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    const prog = gl.createProgram();
    if (!vert || !frag || !prog) {
      setWebglActive(false);
      return;
    }
    gl.attachShader(prog, vert);
    gl.attachShader(prog, frag);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      setWebglActive(false);
      return;
    }

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const aPos = gl.getAttribLocation(prog, "aPos");
    const uRes = gl.getUniformLocation(prog, "uRes");
    const uTime = gl.getUniformLocation(prog, "uTime");
    const uHover = gl.getUniformLocation(prog, "uHover");
    const uVariant = gl.getUniformLocation(prog, "uVariant");

    let width = 1;
    let height = 1;
    let raf = 0;
    let visible = true;
    let currentHover = 0;
    const startAt = performance.now();

    const syncSize = () => {
      const rect = host.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(2, Math.round(rect.width * dpr));
      height = Math.max(2, Math.round(rect.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
    };

    const draw = (now: number) => {
      if (!visible || document.hidden) {
        raf = 0;
        return;
      }
      currentHover += (hoverTargetRef.current - currentHover) * 0.12;
      const elapsed = reducedMotion ? 0 : (now - startAt) * 0.001;

      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(uRes, width, height);
      gl.uniform1f(uTime, elapsed);
      gl.uniform1f(uHover, currentHover);
      gl.uniform1f(uVariant, variant === "cream" ? 1.0 : 0.0);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      if (!reducedMotion) {
        raf = requestAnimationFrame(draw);
      }
    };

    const schedule = () => {
      if (visible && !document.hidden && !raf) {
        raf = requestAnimationFrame(draw);
      }
    };

    const ro = new ResizeObserver(syncSize);
    ro.observe(host);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true;
      if (visible) schedule();
      else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    io.observe(host);

    const onVisibility = () => {
      if (!document.hidden) schedule();
      else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    syncSize();
    raf = requestAnimationFrame(draw);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
    };
  }, [webglActive, variant]);

  const variantClasses =
    variant === "cream"
      ? "bg-gradient-to-r from-[#E8DCC6] via-[#F3EAD9] to-[#DDD0B6] text-[#4E1D24] border border-[#B7A89A]/70 shadow-[0_14px_34px_rgba(0,0,0,0.45)]"
      : "bg-gradient-to-r from-[#160C10] via-[#4E1D24] to-[#160C10] text-[#E8DCC6] border border-[#B7A89A]/45 shadow-[0_14px_34px_rgba(0,0,0,0.55)]";

  const commonClass = `btn-cute-shine relative inline-flex items-center justify-center rounded-full overflow-hidden transition-transform duration-200 active:scale-95 hover:-translate-y-0.5 cursor-pointer select-none ${variantClasses} ${className}`;

  const handlers = {
    onPointerEnter: () => {
      hoverTargetRef.current = 1;
    },
    onPointerLeave: () => {
      hoverTargetRef.current = 0;
    },
    onFocus: () => {
      hoverTargetRef.current = 1;
    },
    onBlur: () => {
      hoverTargetRef.current = 0;
    },
  };

  const canvasOverlay = webglActive ? (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full z-0"
    />
  ) : null;

  if (props.href !== undefined) {
    return (
      <a
        ref={(el) => {
          hostRef.current = el;
        }}
        href={props.href}
        target={props.target}
        rel={props.rel}
        onClick={props.onClick}
        aria-label={ariaLabel}
        className={commonClass}
        {...handlers}
      >
        {canvasOverlay}
        <span className="relative z-10 inline-flex items-center justify-center gap-2 w-full">
          {children}
        </span>
      </a>
    );
  }

  return (
    <button
      ref={(el) => {
        hostRef.current = el;
      }}
      type={props.type ?? "button"}
      disabled={props.disabled}
      onClick={props.onClick}
      aria-label={ariaLabel}
      className={`${commonClass} disabled:opacity-45 disabled:pointer-events-none`}
      {...handlers}
    >
      {canvasOverlay}
      <span className="relative z-10 inline-flex items-center justify-center gap-2 w-full">
        {children}
      </span>
    </button>
  );
}
