"use client";

import { useEffect, useRef, useState } from "react";

type Platform = { x: number; y: number; w: number };

const BEST_KEY = "wobble-best-m";

export default function WobbleDemo() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const resetRef = useRef<() => void>(() => {});
  const [meters, setMeters] = useState(0);
  const [best, setBest] = useState(0);
  const [phase, setPhase] = useState<"idle" | "playing" | "over">("idle");

  useEffect(() => {
    try {
      const stored = Number(window.localStorage.getItem(BEST_KEY));
      if (Number.isFinite(stored) && stored > 0) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- reading the saved best from an external store after hydration
        setBest(stored);
      }
    } catch {
      // storage can be blocked; the demo still plays
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const root = getComputedStyle(document.documentElement);
    const read = (name: string) => root.getPropertyValue(name).trim();
    const paper = read("--color-paper-2");
    const ink = read("--color-ink");
    const mint = read("--color-mint");
    const mintDeep = read("--color-mint-deep");
    const coral = read("--color-accent-3");
    const pear = read("--color-accent");
    const hill1 = read("--color-hill-1");
    const hill2 = read("--color-hill-2");

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const GRAVITY = 1500;
    const RUN = 165;
    const JUMP = 500;
    const JUMP_CHARGE = 300;
    const RADIUS = 18;

    let width = 0;
    let height = 0;
    let platforms: Platform[] = [];
    let player = { x: 0, y: 0, vx: 0, vy: 0, grounded: true };
    let camera = 0;
    let charge = 0;
    let charging = false;
    let started = false;
    let over = false;
    let score = 0;
    let land = 0;
    let bestLocal = 0;
    let raf = 0;
    let last = 0;
    let lastShown = -1;

    try {
      bestLocal = Number(window.localStorage.getItem(BEST_KEY)) || 0;
    } catch {
      bestLocal = 0;
    }

    const buildPlatforms = () => {
      const base = height * 0.66;
      platforms = [
        { x: 0, y: base, w: 260 },
        { x: 300, y: base - 42, w: 150 },
        { x: 480, y: base - 84, w: 150 },
        { x: 680, y: base - 38, w: 160 },
      ];
      extend();
    };

    const extend = () => {
      while (platforms.length === 0 || platforms[platforms.length - 1].x < camera + width * 2) {
        const prev = platforms[platforms.length - 1];
        const gap = 70 + Math.random() * 80;
        const y = Math.min(
          height * 0.78,
          Math.max(
            height * 0.3,
            prev.y + (Math.random() * 2 - 1) * 80,
          ),
        );
        platforms.push({
          x: prev.x + prev.w + gap,
          y,
          w: 110 + Math.random() * 90,
        });
      }
    };

    const reset = () => {
      camera = 0;
      charge = 0;
      charging = false;
      started = false;
      over = false;
      score = 0;
      land = 0;
      lastShown = -1;
      buildPlatforms();
      player = {
        x: 60,
        y: platforms[0].y - RADIUS,
        vx: 0,
        vy: 0,
        grounded: true,
      };
      setMeters(0);
      setPhase("idle");
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      reset();
    };

    const press = () => {
      if (over) {
        reset();
        started = true;
        charging = true;
        setPhase("playing");
        return;
      }
      started = true;
      charging = true;
      setPhase("playing");
    };

    const release = () => {
      if (!charging) return;
      charging = false;
      if (!started || over) return;
      if (player.grounded) {
        player.vy = -(JUMP + JUMP_CHARGE * charge);
        player.grounded = false;
        land = 0;
      }
      charge = 0;
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== " " && event.key !== "Enter") return;
      event.preventDefault();
      if (event.repeat) return;
      press();
    };

    const onKeyUp = (event: KeyboardEvent) => {
      if (event.key !== " " && event.key !== "Enter") return;
      event.preventDefault();
      release();
    };

    const endRun = () => {
      over = true;
      charging = false;
      setPhase("over");
      const final = Math.floor(score);
      if (final > bestLocal) {
        bestLocal = final;
        setBest(final);
        try {
          window.localStorage.setItem(BEST_KEY, String(final));
        } catch {
          // ignore storage failures
        }
      }
    };

    const step = (dt: number) => {
      if (over) return;

      if (started) {
        player.x += RUN * dt;
        score = Math.max(0, (player.x - 60) / 50);
      }

      if (charging && player.grounded) {
        charge = Math.min(1, charge + dt / 0.55);
      }

      if (!player.grounded) {
        player.vy += GRAVITY * dt;
        player.y += player.vy * dt;

        const prevBottom = player.y + RADIUS - player.vy * dt;
        for (const p of platforms) {
          if (
            player.vy >= 0 &&
            player.y + RADIUS >= p.y &&
            prevBottom <= p.y + 8 &&
            player.x + RADIUS * 0.5 > p.x &&
            player.x - RADIUS * 0.5 < p.x + p.w
          ) {
            player.y = p.y - RADIUS;
            player.vy = 0;
            player.grounded = true;
            land = 1;
            break;
          }
        }
      }

      if (player.grounded) {
        const support = platforms.some(
          (p) =>
            player.x > p.x - RADIUS * 0.4 &&
            player.x < p.x + p.w + RADIUS * 0.4 &&
            Math.abs(player.y + RADIUS - p.y) < 2,
        );
        if (!support) player.grounded = false;
      }

      if (player.y - RADIUS > height + 40) endRun();

      if (land > 0) land = Math.max(0, land - dt * 4);

      const targetCamera = Math.max(0, player.x - width * 0.32);
      camera += (targetCamera - camera) * Math.min(1, dt * 9);

      platforms = platforms.filter((p) => p.x + p.w > camera - 240);
      extend();

      const shown = Math.floor(score);
      if (shown !== lastShown) {
        lastShown = shown;
        setMeters(shown);
      }
    };

    const drawHill = (baseY: number, amp: number, phase: number, color: string) => {
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let x = 0; x <= width + 12; x += 12) {
        ctx.lineTo(
          x,
          baseY + Math.sin((x + phase) / 170) * amp + Math.sin((x + phase) / 61) * amp * 0.28,
        );
      }
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      drawHill(height * 0.82, 22, camera * 0.16, hill1);
      drawHill(height * 0.92, 16, camera * 0.3 + 120, hill2);

      for (const p of platforms) {
        const x = p.x - camera;
        if (x > width + 40 || x + p.w < -40) continue;
        ctx.beginPath();
        ctx.roundRect(x, p.y, p.w, 16, 8);
        ctx.fillStyle = mint;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = mintDeep;
        ctx.globalAlpha = 0.35;
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.roundRect(x + 6, p.y + 4, Math.max(0, p.w - 12), 3, 2);
        ctx.fillStyle = paper;
        ctx.globalAlpha = 0.55;
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      const px = player.x - camera;
      const py = player.y;
      const bob = !started && !reduced ? Math.sin(performance.now() / 420) * 2 : 0;
      const squash = charging ? charge * 0.26 : 0;
      const stretch = player.grounded
        ? -land * 0.18
        : Math.max(-0.16, Math.min(0.2, -player.vy / 2600));
      const sx = 1 + squash - stretch;
      const sy = 1 - squash + stretch;

      ctx.save();
      ctx.translate(px, py + bob);
      ctx.scale(sx, sy);

      ctx.beginPath();
      ctx.ellipse(0, 0, RADIUS, RADIUS * 0.97, 0, 0, Math.PI * 2);
      ctx.fillStyle = coral;
      ctx.fill();

      ctx.beginPath();
      ctx.ellipse(-6, -7, 5.2, 3.4, -0.6, 0, Math.PI * 2);
      ctx.fillStyle = paper;
      ctx.globalAlpha = 0.45;
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.fillStyle = ink;
      if (over) {
        ctx.lineWidth = 2;
        ctx.strokeStyle = ink;
        [-1, 1].forEach((side) => {
          ctx.beginPath();
          ctx.moveTo(side * 5 - 3, -4);
          ctx.lineTo(side * 5 + 3, 2);
          ctx.moveTo(side * 5 + 3, -4);
          ctx.lineTo(side * 5 - 3, 2);
          ctx.stroke();
        });
      } else {
        ctx.beginPath();
        ctx.arc(4, -3, 1.9, 0, Math.PI * 2);
        ctx.arc(11, -3, 1.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = ink;
        ctx.lineCap = "round";
        ctx.arc(7, 3, 3.2, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
      ctx.restore();

      if (charging && player.grounded && charge > 0.03) {
        const meterW = 46;
        const x = px - meterW / 2;
        const y = py - RADIUS - 22;
        ctx.beginPath();
        ctx.roundRect(x, y, meterW, 7, 4);
        ctx.fillStyle = ink;
        ctx.globalAlpha = 0.12;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.roundRect(x, y, meterW * charge, 7, 4);
        ctx.fillStyle = pear;
        ctx.fill();
        ctx.beginPath();
        ctx.roundRect(x, y, meterW * charge, 7, 4);
        ctx.strokeStyle = ink;
        ctx.globalAlpha = 0.18;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    };

    const frame = (now: number) => {
      if (!last) last = now;
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      step(dt);
      draw();
      raf = requestAnimationFrame(frame);
    };

    resize();
    canvas.addEventListener("pointerdown", press);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    canvas.addEventListener("keydown", onKeyDown);
    canvas.addEventListener("keyup", onKeyUp);
    canvas.addEventListener("blur", release);
    raf = requestAnimationFrame(frame);

    const observer = new ResizeObserver(() => {
      const rect = canvas.getBoundingClientRect();
      if (Math.abs(rect.width - width) > 1 || Math.abs(rect.height - height) > 1) {
        resize();
      }
    });
    observer.observe(canvas);

    resetRef.current = () => {
      reset();
    };

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      canvas.removeEventListener("pointerdown", press);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      canvas.removeEventListener("keydown", onKeyDown);
      canvas.removeEventListener("keyup", onKeyUp);
      canvas.removeEventListener("blur", release);
    };
  }, []);

  return (
    <div className="game">
      <div className="game__bar">
        <span className="game__label">Playable demo</span>
      </div>

      <div className="game__stage">
        <canvas
          className="game__canvas"
          ref={canvasRef}
          tabIndex={0}
          role="application"
          aria-label="Wobble game demo. Hold Space or press and hold on the field to charge, then release to hop."
        />
        <p className={`game__hint ${phase === "playing" ? "is-hidden" : ""}`}>
          {phase === "over"
            ? "Tap to have another go"
            : "Hold to charge, release to hop"}
        </p>
      </div>

      <div className="game__foot">
        <span className="game__score">
          <span>{meters} m</span>
          <span className="game__best">best {best} m</span>
        </span>
        {phase !== "idle" ? (
          <button
            type="button"
            className="game__reset"
            onClick={() => resetRef.current()}
          >
            {phase === "over" ? "Play again" : "Start over"}
          </button>
        ) : null}
      </div>

      <p className="visually-hidden" role="status">
        {phase === "over"
          ? `Run over. ${meters} metres. Best ${best} metres.`
          : ""}
      </p>
    </div>
  );
}
