"use client";

import React, { useEffect, useRef } from "react";

interface SpherePoint {
  lat: number;
  lon: number;
  size: number;
  isHot: boolean;
}

export function HeroGlobeSpinner() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const size = 320;
    canvas.width = size;
    canvas.height = size;
    const cx = size / 2;
    const cy = size / 2;
    const R = size * 0.34;

    // Generate Fibonacci-distributed 3D sphere points
    const points: SpherePoint[] = [];
    const total = 180;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < total; i++) {
      const y = 1 - (i / (total - 1)) * 2;
      const lat = Math.asin(y);
      const lon = goldenAngle * i;
      points.push({
        lat,
        lon,
        size: i % 9 === 0 ? 2.1 : 1.15,
        isHot: i % 9 === 0,
      });
    }

    let angle = 0;
    let animId = 0;

    const draw = () => {
      ctx.clearRect(0, 0, size, size);
      angle += 0.0085;

      // Subtle inner cyan/violet holographic aura
      const aura = ctx.createRadialGradient(cx, cy, R * 0.25, cx, cy, R * 1.12);
      aura.addColorStop(0, "rgba(0, 201, 244, 0.06)");
      aura.addColorStop(0.75, "rgba(147, 61, 255, 0.14)");
      aura.addColorStop(1, "rgba(0, 201, 244, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.12, 0, Math.PI * 2);
      ctx.fill();

      // Rotating 3D meridian rings (longitude lines)
      const meridians = 8;
      for (let m = 0; m < meridians; m++) {
        const lon = angle + (m * Math.PI) / meridians;
        ctx.beginPath();
        let first = true;
        for (let step = 0; step <= 48; step++) {
          const lat = -Math.PI / 2 + (step / 48) * Math.PI;
          const x3 = Math.cos(lat) * Math.sin(lon);
          const y3 = Math.sin(lat);
          const z3 = Math.cos(lat) * Math.cos(lon);
          if (z3 >= -0.05) {
            const sx = cx + x3 * R;
            const sy = cy - y3 * R;
            if (first) {
              ctx.moveTo(sx, sy);
              first = false;
            } else {
              ctx.lineTo(sx, sy);
            }
          } else {
            first = true;
          }
        }
        ctx.strokeStyle =
          m % 2 === 0 ? "rgba(0, 201, 244, 0.28)" : "rgba(164, 60, 255, 0.22)";
        ctx.lineWidth = 0.9;
        ctx.stroke();
      }

      // Latitude parallels
      const latitudes = [-0.65, -0.32, 0, 0.32, 0.65];
      for (const lat of latitudes) {
        const rr = Math.cos(lat) * R;
        const yy = cy - Math.sin(lat) * R;
        ctx.beginPath();
        ctx.ellipse(cx, yy, rr, rr * 0.22, 0, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(101, 215, 255, 0.16)";
        ctx.lineWidth = 0.75;
        ctx.stroke();
      }

      // Rotating 3D surface nodes
      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        const lon = p.lon + angle;
        const x3 = Math.cos(p.lat) * Math.sin(lon);
        const y3 = Math.sin(p.lat);
        const z3 = Math.cos(p.lat) * Math.cos(lon);

        if (z3 > 0) {
          const sx = cx + x3 * R;
          const sy = cy - y3 * R;
          const depthAlpha = 0.22 + z3 * 0.78;
          ctx.beginPath();
          ctx.arc(sx, sy, p.size * (0.7 + z3 * 0.45), 0, Math.PI * 2);
          ctx.fillStyle = p.isHot
            ? `rgba(255, 79, 178, ${depthAlpha.toFixed(2)})`
            : `rgba(110, 224, 255, ${(depthAlpha * 0.75).toFixed(2)})`;
          ctx.fill();
        }
      }

      // Orbiting satellite dots on tilted rings
      const orbit1 = angle * 1.6;
      const ox1 = cx + Math.cos(orbit1) * (R * 1.32);
      const oy1 = cy + Math.sin(orbit1) * (R * 0.42);
      ctx.beginPath();
      ctx.arc(ox1, oy1, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = "#00c9f4";
      ctx.shadowColor = "#00c9f4";
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.shadowBlur = 0;

      const orbit2 = -angle * 1.3 + 2.1;
      const ox2 = cx + Math.cos(orbit2) * (R * 1.28);
      const oy2 = cy + Math.sin(orbit2) * (R * 0.36);
      ctx.beginPath();
      ctx.arc(ox2, oy2, 2.8, 0, Math.PI * 2);
      ctx.fillStyle = "#ff319c";
      ctx.shadowColor = "#ff319c";
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.shadowBlur = 0;

      animId = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="hero-globe-spinner"
    />
  );
}
