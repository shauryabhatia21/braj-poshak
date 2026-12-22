"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";

interface Burst {
  id: number;
  x: number;
  y: number;
}

const MOTIFS = [
  { id: "m1", kind: "lotus", left: "3%", top: "14%", size: 22, anim: "animate-float-gentle", delay: "0s" },
  { id: "m2", kind: "crescent", left: "92%", top: "17%", size: 20, anim: "animate-float-gentle-alt", delay: "0.7s" },
  { id: "m3", kind: "leaf", left: "3%", top: "45%", size: 24, anim: "animate-float-gentle-alt", delay: "1.3s" },
  { id: "m4", kind: "star", left: "92%", top: "40%", size: 18, anim: "animate-twinkle", delay: "0.4s" },
  { id: "m5", kind: "morpankh", left: "90%", top: "68%", size: 24, anim: "animate-float-gentle", delay: "1.7s" },
  { id: "m6", kind: "star", left: "4%", top: "74%", size: 16, anim: "animate-twinkle", delay: "2.1s" },
  { id: "m7", kind: "lotus", left: "89%", top: "87%", size: 20, anim: "animate-float-gentle-alt", delay: "1.1s" },
  { id: "m8", kind: "bansuri", left: "4%", top: "90%", size: 22, anim: "animate-float-gentle", delay: "2.6s" },
] as const;

function BrajSvg({
  kind,
  size,
}: {
  kind: (typeof MOTIFS)[number]["kind"];
  size: number;
}) {
  if (kind === "lotus") {
    return (
      <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
        <path
          d="M18 6C21 12 22 18 18 25C14 18 15 12 18 6Z"
          fill="#E8DCC6"
          fillOpacity="0.58"
        />
        <path
          d="M18 25C12 22 8 17 7 11C12 12 16 17 18 25Z"
          fill="#722F37"
          fillOpacity="0.72"
          stroke="#B7A89A"
          strokeOpacity="0.5"
          strokeWidth="1"
        />
        <path
          d="M18 25C24 22 28 17 29 11C24 12 20 17 18 25Z"
          fill="#722F37"
          fillOpacity="0.72"
          stroke="#B7A89A"
          strokeOpacity="0.5"
          strokeWidth="1"
        />
      </svg>
    );
  }
  if (kind === "crescent") {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
        <path
          d="M20.5 6.5C15.2 7.4 11.5 12.1 11.5 17.5C11.5 23.1 16.1 27.6 21.8 27.5C15.4 28.4 9.2 23.8 8.3 17.1C7.4 10.4 12.7 5.2 20.5 6.5Z"
          fill="#E8DCC6"
          fillOpacity="0.5"
        />
        <path
          d="M23 9L24.2 12.2L27.4 13.4L24.2 14.6L23 17.8L21.8 14.6L18.6 13.4L21.8 12.2L23 9Z"
          fill="#B7A89A"
          fillOpacity="0.85"
        />
      </svg>
    );
  }
  if (kind === "leaf") {
    return (
      <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
        <path
          d="M7 29C9 18 16 10 29 7C26 20 18 27 7 29Z"
          fill="#722F37"
          fillOpacity="0.55"
          stroke="#B7A89A"
          strokeOpacity="0.55"
          strokeWidth="1.1"
        />
        <path
          d="M7 29L24 12"
          stroke="#E8DCC6"
          strokeOpacity="0.55"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (kind === "morpankh") {
    return (
      <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
        <ellipse
          cx="18"
          cy="15"
          rx="8"
          ry="11"
          fill="#722F37"
          fillOpacity="0.48"
          stroke="#B7A89A"
          strokeOpacity="0.6"
          strokeWidth="1.2"
        />
        <ellipse
          cx="18"
          cy="14"
          rx="4"
          ry="6"
          fill="#E8DCC6"
          fillOpacity="0.55"
        />
        <circle cx="18" cy="14" r="1.8" fill="#722F37" />
      </svg>
    );
  }
  if (kind === "bansuri") {
    return (
      <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
        <rect
          x="5"
          y="16"
          width="26"
          height="4.5"
          rx="2.2"
          transform="rotate(-24 18 18)"
          fill="#B7A89A"
          fillOpacity="0.58"
          stroke="#E8DCC6"
          strokeOpacity="0.4"
          strokeWidth="1"
        />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none">
      <path
        d="M14 2L16.6 11.4L26 14L16.6 16.6L14 26L11.4 16.6L2 14L11.4 11.4L14 2Z"
        fill="#E8DCC6"
        fillOpacity="0.68"
      />
    </svg>
  );
}

export function CuteBackgroundAnimations() {
  const [bursts, setBursts] = useState<Burst[]>([]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 26,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      const id = Date.now() + Math.random();
      setBursts((prev) => [...prev.slice(-3), { id, x: e.clientX, y: e.clientY }]);
      setTimeout(() => {
        setBursts((prev) => prev.filter((b) => b.id !== id));
      }, 680);
    };
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, []);

  // Theme-matched Obsidian + Burgundy + Mocha Cream particle constellation canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let w = 0;
    let h = 0;
    const particles: Array<{
      x: number;
      y: number;
      r: number;
      vx: number;
      vy: number;
      phase: number;
      speed: number;
      tone: string;
    }> = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (particles.length === 0) {
        const count = w < 640 ? 22 : 38;
        const tones = [
          "232, 220, 198", // Mocha Cream
          "183, 168, 154", // Cosmic Latte
          "168, 72, 84",   // Luminous Burgundy rose
        ];
        for (let i = 0; i < count; i++) {
          particles.push({
            x: Math.random() * w,
            y: Math.random() * h,
            r: 0.9 + Math.random() * 1.9,
            vx: (Math.random() - 0.5) * 0.22,
            vy: -0.14 - Math.random() * 0.28,
            phase: Math.random() * Math.PI * 2,
            speed: 0.015 + Math.random() * 0.02,
            tone: tones[i % tones.length],
          });
        }
      }
    };

    const tick = () => {
      if (document.hidden) {
        raf = 0;
        return;
      }
      ctx.clearRect(0, 0, w, h);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.phase += p.speed;
        if (p.y < -12) {
          p.y = h + 12;
          p.x = Math.random() * w;
        }
        if (p.x < -12) p.x = w + 12;
        if (p.x > w + 12) p.x = -12;

        const alpha = 0.24 + 0.5 * (0.5 + 0.5 * Math.sin(p.phase));
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4.5);
        g.addColorStop(0, `rgba(${p.tone}, ${alpha})`);
        g.addColorStop(1, `rgba(${p.tone}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle desktop constellation filaments between nearby stars
      if (w >= 768) {
        ctx.lineWidth = 0.6;
        for (let i = 0; i < particles.length; i++) {
          for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const dist = Math.hypot(dx, dy);
            if (dist < 115) {
              ctx.strokeStyle = `rgba(232, 220, 198, ${(1 - dist / 115) * 0.08})`;
              ctx.beginPath();
              ctx.moveTo(particles[i].x, particles[i].y);
              ctx.lineTo(particles[j].x, particles[j].y);
              ctx.stroke();
            }
          }
        }
      }
      raf = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      if (!document.hidden && !raf) raf = requestAnimationFrame(tick);
    };

    resize();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    raf = requestAnimationFrame(tick);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <>
      {/* Scroll progress neon hairline */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothProgress }}
        className="fixed top-0 left-0 right-0 h-[2.5px] z-[60] origin-left bg-gradient-to-r from-[#722F37] via-[#B7A89A] to-[#E8DCC6] shadow-[0_0_12px_rgba(232,220,198,0.65)] pointer-events-none"
      />

      {/* Ambient theme-matched starlight & floating sacred motifs */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
      >
        <canvas ref={canvasRef} className="w-full h-full opacity-80" />
        {[
          { left: "16%", top: "12%", delay: "0s", tone: "#F3C78A" },
          { left: "78%", top: "18%", delay: "1.8s", tone: "#E8DCC6" },
          { left: "26%", top: "52%", delay: "3.4s", tone: "#D97736" },
          { left: "84%", top: "62%", delay: "2.2s", tone: "#F3C78A" },
          { left: "48%", top: "30%", delay: "4.6s", tone: "#FAF3E7" },
        ].map((petal, idx) => (
          <span
            key={idx}
            style={{
              left: petal.left,
              top: petal.top,
              animationDelay: petal.delay,
              backgroundColor: petal.tone,
            }}
            className="animate-petal-drift absolute w-2 h-3 rounded-tl-full rounded-br-full opacity-0 blur-[0.4px]"
          />
        ))}
        {MOTIFS.map((motif) => (
          <div
            key={motif.id}
            style={{
              left: motif.left,
              top: motif.top,
              animationDelay: motif.delay,
              opacity: 0.42,
            }}
            className={`absolute ${motif.anim}`}
          >
            <BrajSvg kind={motif.kind} size={motif.size} />
          </div>
        ))}
      </div>

      {/* Tap-to-bloom devotional sparkle burst */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      >
        {bursts.map((b) => (
          <div key={b.id} style={{ left: b.x, top: b.y }} className="absolute">
            {[
              { tx: "-20px", ty: "-28px", sym: "✦", color: "#FAF3E7" },
              { tx: "20px", ty: "-28px", sym: "❖", color: "#B7A89A" },
              { tx: "0px", ty: "-42px", sym: "✧", color: "#E8DCC6" },
              { tx: "-8px", ty: "-14px", sym: "•", color: "#722F37" },
            ].map((p, i) => (
              <span
                key={i}
                style={
                  {
                    "--tx": p.tx,
                    "--ty": p.ty,
                    color: p.color,
                  } as React.CSSProperties
                }
                className="bloom-particle absolute text-xs sm:text-sm drop-shadow-[0_0_8px_rgba(232,220,198,0.65)]"
              >
                {p.sym}
              </span>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}
