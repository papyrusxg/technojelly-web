"use client";

import { useEffect, useRef } from "react";

export default function JellySample() {
  const stageRef = useRef<HTMLButtonElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pokeRef = useRef<() => void>(() => {});

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const root = getComputedStyle(document.documentElement);
    const paper = root.getPropertyValue("--color-fringe").trim();
    const coral = root.getPropertyValue("--color-accent-3").trim();
    const jellyDeep = root.getPropertyValue("--color-jelly-deep").trim();
    const pear = root.getPropertyValue("--color-accent").trim();
    const ink = root.getPropertyValue("--color-ink").trim();

    const N = 84;
    const offs = new Float32Array(N);
    const vels = new Float32Array(N);
    const angles = Array.from({ length: N }, (_, i) => (i / N) * Math.PI * 2);

    let width = 0;
    let height = 0;
    let cx = 0;
    let cy = 0;
    let radius = 100;
    let impulse = 0;
    let impulseVel = 0;
    let pointerX = -9999;
    let pointerY = -9999;
    let pointerInside = false;
    let raf = 0;
    let last = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx = width / 2;
      cy = height * 0.54;
      radius = Math.min(width, height) * 0.34;
    };

    const path = () => {
      const points: Array<{ x: number; y: number }> = [];
      const time = performance.now() / 1000;

      for (let i = 0; i < N; i++) {
        const angle = angles[i];
        const px = cx + Math.cos(angle) * radius;
        const py = cy + Math.sin(angle) * radius;

        let push = 0;
        if (pointerInside) {
          const far = Math.hypot(px - pointerX, py - pointerY);
          const reach = radius * 1.5;
          if (far < reach) {
            const falloff = 1 - far / reach;
            push = -radius * 0.16 * falloff * falloff;
          }
        }

        const shape =
          1 +
          Math.cos(angle * 2 + 0.5) * 0.055 +
          Math.sin(angle * 3 - 0.7) * 0.03;
        const idle =
          Math.sin(angle * 3 + time * 0.9) * radius * 0.012 +
          Math.sin(angle * 5 - time * 1.3) * radius * 0.007;
        const kick =
          Math.cos(angle * 2 + 0.6) * radius * 0.16 * impulse +
          Math.sin(angle * 3 - 0.4) * radius * 0.05 * impulse;

        const r = (radius + offs[i] + push + idle + kick) * shape;
        const droop = Math.sin(angle) > 0 ? Math.sin(angle) ** 2 * radius * 0.09 : 0;
        points.push({
          x: cx + Math.cos(angle) * r * 1.05,
          y: cy + Math.sin(angle) * r * 0.95 + droop,
        });
      }

      ctx.beginPath();
      const first = points[0];
      const second = points[1];
      ctx.moveTo((first.x + second.x) / 2, (first.y + second.y) / 2);
      for (let i = 1; i <= N; i++) {
        const p = points[i % N];
        const next = points[(i + 1) % N];
        ctx.quadraticCurveTo(p.x, p.y, (p.x + next.x) / 2, (p.y + next.y) / 2);
      }
      ctx.closePath();
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      ctx.save();
      ctx.shadowColor = "oklch(20% 0.014 255 / 0.16)";
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 10;
      ctx.beginPath();
      ctx.ellipse(
        cx - radius * 1.02,
        cy - radius * 0.82,
        radius * 0.16,
        radius * 0.16,
        0,
        0,
        Math.PI * 2,
      );
      ctx.fillStyle = pear;
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.shadowColor = "oklch(20% 0.014 255 / 0.2)";
      ctx.shadowBlur = 26;
      ctx.shadowOffsetY = 16;
      path();
      ctx.fillStyle = coral;
      ctx.fill();
      ctx.restore();

      path();
      ctx.lineWidth = 2;
      ctx.strokeStyle = jellyDeep;
      ctx.globalAlpha = 0.32;
      ctx.stroke();
      ctx.globalAlpha = 1;

      ctx.save();
      ctx.translate(cx - radius * 0.3, cy - radius * 0.42);
      ctx.rotate(-0.5);
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 0.3, radius * 0.16, 0, 0, Math.PI * 2);
      ctx.fillStyle = paper;
      ctx.globalAlpha = 0.55;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.restore();

      ctx.beginPath();
      ctx.ellipse(
        cx + radius * 0.18,
        cy + radius * 0.4,
        radius * 0.24,
        radius * 0.1,
        -0.3,
        0,
        Math.PI * 2,
      );
      ctx.fillStyle = ink;
      ctx.globalAlpha = 0.05;
      ctx.fill();
      ctx.globalAlpha = 1;
    };

    const step = (dt: number) => {
      const k = 150;
      const damp = 11;
      const targetScale = pointerInside ? 1 : 0;

      for (let i = 0; i < N; i++) {
        const accel = -offs[i] * k - vels[i] * damp;
        vels[i] += accel * dt;
        offs[i] += vels[i] * dt;
      }

      const accel = -impulse * 170 - impulseVel * 12;
      impulseVel += accel * dt;
      impulse += impulseVel * dt;

      // gentle settle toward zero when the pointer leaves
      if (!pointerInside) {
        for (let i = 0; i < N; i++) vels[i] *= 1 - 0.2 * dt * targetScale;
      }
    };

    const frame = (now: number) => {
      if (!last) last = now;
      const dt = Math.min(0.032, (now - last) / 1000);
      last = now;
      step(dt);
      draw();
      raf = requestAnimationFrame(frame);
    };

    resize();
    draw();

    if (reduced) {
      // A single still blob, no pointer follow, no loop.
      pokeRef.current = () => {};
      const onResize = () => {
        resize();
        draw();
      };
      window.addEventListener("resize", onResize);
      return () => window.removeEventListener("resize", onResize);
    }

    const onMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerX = event.clientX - rect.left;
      pointerY = event.clientY - rect.top;
      pointerInside =
        Math.hypot(pointerX - cx, pointerY - cy) < radius * 1.35;
    };

    const onLeave = () => {
      pointerInside = false;
    };

    const onDown = () => {
      impulseVel -= 2.4;
    };

    pokeRef.current = () => {
      impulseVel -= 2.4;
    };

    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerleave", onLeave);
    stage.addEventListener("pointerdown", onDown);
    raf = requestAnimationFrame(frame);

    const observer = new ResizeObserver(() => {
      resize();
      draw();
    });
    observer.observe(canvas);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
      stage.removeEventListener("pointerdown", onDown);
    };
  }, []);

  return (
    <figure className="sample">
      <figcaption className="sample__bar">
        <span>Material sample</span>
        <span>soft body</span>
      </figcaption>

      <button
        type="button"
        className="sample__stage"
        ref={stageRef}
        onClick={() => pokeRef.current()}
        aria-label="Poke the jelly sample"
      >
        <canvas className="sample__canvas" ref={canvasRef} aria-hidden="true" />
      </button>

      <p className="sample__foot">
        <span>Poke it, it pushes back.</span>
      </p>
    </figure>
  );
}
