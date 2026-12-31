"use client";
import { useEffect, useRef } from "react";
export default function Waves() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!,
      ctx = c.getContext("2d")!;
    let frame = 0,
      last = -100;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    function draw(t: number) {
      if (!motion.matches) frame = requestAnimationFrame(draw);
      if (t - last < 50) return;
      last = t;
      const w = c.clientWidth,
        h = c.clientHeight;
      if (!w || !h) return;
      if (c.width !== w * 2 || c.height !== h * 2) {
        c.width = w * 2;
        c.height = h * 2;
        ctx.scale(2, 2);
      }
      ctx.clearRect(0, 0, w, h);
      const phase = t * 0.00022;
      for (let j = 0; j < 54; j++) {
        let r = j / 54;
        ctx.fillStyle =
          "rgba(29,226,208," +
          (0.12 + 0.6 * Math.pow(Math.cos(r * 5), 6)) +
          ")";
        for (let x = 0; x < w; x += 4) {
          let u = x / w,
            y =
              h *
              (0.57 +
                0.16 * Math.sin(8 * u + phase + r * 2) +
                0.22 * Math.cos(11 * u - r * 3 + phase * 0.6) +
                0.22 * r -
                0.34 * u);
          ctx.fillRect(x, y, 1.35, 1.35);
        }
      }
    }
    const reset = () => {
      cancelAnimationFrame(frame);
      last = -100;
      draw(0);
    };
    reset();
    window.addEventListener("resize", reset);
    motion.addEventListener("change", reset);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", reset);
      motion.removeEventListener("change", reset);
    };
  }, []);
  return <canvas ref={ref} aria-hidden />;
}
