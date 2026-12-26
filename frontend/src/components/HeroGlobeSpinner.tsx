"use client";

import React, { useEffect, useRef } from "react";

// Compact high-recognition continent polygons [lonDeg, latDeg] for real 3D Earth rotation
const CONTINENTS: Array<Array<[number, number]>> = [
  // North America
  [
    [-168, 65], [-145, 70], [-120, 70], [-95, 68], [-80, 62], [-64, 48],
    [-70, 42], [-80, 26], [-88, 21], [-83, 10], [-78, 8], [-92, 15],
    [-105, 20], [-117, 32], [-125, 48], [-140, 60], [-162, 60],
  ],
  // Greenland
  [[-52, 60], [-42, 62], [-22, 72], [-28, 82], [-56, 80], [-60, 70]],
  // South America
  [
    [-78, 9], [-68, 11], [-50, 0], [-35, -6], [-38, -18], [-48, -28],
    [-58, -38], [-67, -54], [-74, -50], [-72, -32], [-71, -18], [-81, -4],
  ],
  // Europe
  [
    [-10, 36], [0, 38], [12, 44], [24, 38], [32, 46], [42, 54],
    [55, 66], [30, 70], [12, 68], [5, 58], [-5, 48], [-9, 42],
  ],
  // Africa
  [
    [-17, 15], [-6, 35], [10, 37], [32, 31], [43, 12], [51, 11],
    [41, -4], [35, -24], [26, -34], [18, -34], [12, -16], [8, 4], [-8, 5],
  ],
  // Asia
  [
    [32, 36], [42, 42], [56, 54], [75, 72], [115, 73], [155, 66],
    [168, 60], [142, 52], [130, 40], [122, 30], [108, 16], [100, 4],
    [95, 16], [88, 22], [77, 8], [68, 24], [56, 25], [44, 14], [36, 28],
  ],
  // Australia
  [
    [114, -22], [128, -14], [142, -12], [153, -26], [148, -38],
    [136, -35], [115, -34],
  ],
  // Japan / Islands
  [[130, 32], [140, 36], [145, 44], [139, 41]],
  // UK
  [[-6, 50], [1, 51], [-2, 58], [-6, 56]],
];

// Glowing major city hubs [lonDeg, latDeg] for authentic night-earth golden/pink lights
const CITY_HUBS: Array<[number, number]> = [
  [-74, 40], [-118, 34], [-87, 42], [-99, 19], [-46, -23], [-58, -34],
  [-0.1, 51], [2.3, 48], [13.4, 52], [37.6, 55], [29, 41], [31, 30],
  [3.4, 6.5], [28, -26], [55, 25], [72.8, 19], [77.2, 28.6], [88.3, 22.5],
  [100.5, 13.7], [103.8, 1.3], [114.1, 22.3], [121.5, 31.2], [116.4, 39.9],
  [139.7, 35.7], [127, 37.5], [151.2, -33.8], [145, -37.8], [-122, 37],
  [-79, 43], [-3.7, 40.4], [12.5, 41.9], [46.7, 24.7], [106.8, -6.2],
];

const DEG = Math.PI / 180;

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

    const size = 380;
    canvas.width = size;
    canvas.height = size;
    const cx = size / 2;
    const cy = size / 2;
    const R = size * 0.455;
    const tilt = 16 * DEG; // Earth axial tilt
    const cosT = Math.cos(tilt);
    const sinT = Math.sin(tilt);

    // Precompute deterministic city-cluster sparkles around major hubs
    const sparkles: Array<{ lon: number; lat: number; hot: boolean; sz: number }> = [];
    CITY_HUBS.forEach(([lon, lat], idx) => {
      sparkles.push({ lon: lon * DEG, lat: lat * DEG, hot: true, sz: 2.2 });
      for (let k = 0; k < 5; k++) {
        const dLon = Math.sin(idx * 17 + k * 9.3) * 5.5;
        const dLat = Math.cos(idx * 13 + k * 7.1) * 4.2;
        sparkles.push({
          lon: (lon + dLon) * DEG,
          lat: (lat + dLat) * DEG,
          hot: k % 2 === 0,
          sz: 1.0 + (k % 3) * 0.45,
        });
      }
    });

    // Helper: 3D spherical projection with axial tilt
    const project = (lonRad: number, latRad: number, rot: number) => {
      const l = lonRad + rot;
      const x0 = Math.cos(latRad) * Math.sin(l);
      const y0 = Math.sin(latRad);
      const z0 = Math.cos(latRad) * Math.cos(l);
      // Tilt around X axis
      const y = y0 * cosT - z0 * sinT;
      const z = y0 * sinT + z0 * cosT;
      return { x: cx + x0 * R, y: cy - y * R, z };
    };

    let rot = -0.7;
    let animId = 0;

    const draw = () => {
      ctx.clearRect(0, 0, size, size);
      rot += 0.008;

      // 1. Opaque deep-space blue sphere body (completely replaces static globe underneath)
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.clip();

      const oceanGrad = ctx.createRadialGradient(
        cx - R * 0.28,
        cy - R * 0.28,
        R * 0.08,
        cx,
        cy,
        R
      );
      oceanGrad.addColorStop(0, "#12427a");
      oceanGrad.addColorStop(0.42, "#09214a");
      oceanGrad.addColorStop(0.78, "#06112d");
      oceanGrad.addColorStop(1, "#04081a");
      ctx.fillStyle = oceanGrad;
      ctx.fillRect(0, 0, size, size);

      // 2. Subtle rotating longitude / latitude holographic grid
      ctx.lineWidth = 0.7;
      for (let m = 0; m < 12; m++) {
        const lon = m * 30 * DEG;
        ctx.beginPath();
        let started = false;
        for (let s = -84; s <= 84; s += 6) {
          const p = project(lon, s * DEG, rot);
          if (p.z > 0) {
            if (!started) {
              ctx.moveTo(p.x, p.y);
              started = true;
            } else {
              ctx.lineTo(p.x, p.y);
            }
          } else {
            started = false;
          }
        }
        ctx.strokeStyle = "rgba(0, 201, 244, 0.16)";
        ctx.stroke();
      }

      for (const latDeg of [-60, -30, 0, 30, 60]) {
        ctx.beginPath();
        let started = false;
        for (let d = 0; d <= 360; d += 6) {
          const p = project(d * DEG, latDeg * DEG, rot);
          if (p.z > 0) {
            if (!started) {
              ctx.moveTo(p.x, p.y);
              started = true;
            } else {
              ctx.lineTo(p.x, p.y);
            }
          } else {
            started = false;
          }
        }
        ctx.strokeStyle =
          latDeg === 0 ? "rgba(0, 201, 244, 0.25)" : "rgba(116, 175, 255, 0.13)";
        ctx.stroke();
      }

      // 3. Draw real 3D rotating continents (front-facing hemisphere)
      for (const poly of CONTINENTS) {
        const projected = poly.map(([lon, lat]) => project(lon * DEG, lat * DEG, rot));
        const visibleCount = projected.filter((p) => p.z > -0.05).length;
        if (visibleCount < 3) continue;

        ctx.beginPath();
        let started = false;
        for (let i = 0; i < projected.length; i++) {
          const p = projected[i];
          // Clamp points slightly behind limb onto horizon for smooth wrap
          if (p.z > -0.18) {
            if (!started) {
              ctx.moveTo(p.x, p.y);
              started = true;
            } else {
              ctx.lineTo(p.x, p.y);
            }
          }
        }
        ctx.closePath();

        const landGrad = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
        landGrad.addColorStop(0, "rgba(56, 189, 248, 0.42)");
        landGrad.addColorStop(0.55, "rgba(124, 92, 255, 0.36)");
        landGrad.addColorStop(1, "rgba(255, 79, 178, 0.32)");
        ctx.fillStyle = landGrad;
        ctx.fill();

        ctx.strokeStyle = "rgba(135, 228, 255, 0.72)";
        ctx.lineWidth = 1.15;
        ctx.stroke();
      }

      // 4. Shimmering golden & cyan city lights on continents
      for (const sp of sparkles) {
        const p = project(sp.lon, sp.lat, rot);
        if (p.z > 0.08) {
          const a = Math.min(1, p.z * 1.15);
          ctx.beginPath();
          ctx.arc(p.x, p.y, sp.sz * (0.75 + p.z * 0.4), 0, Math.PI * 2);
          ctx.fillStyle = sp.hot
            ? `rgba(255, 212, 128, ${a.toFixed(2)})`
            : `rgba(110, 224, 255, ${(a * 0.85).toFixed(2)})`;
          ctx.fill();
        }
      }

      // 5. Glowing network arcs connecting visible hubs
      ctx.lineWidth = 0.75;
      for (let i = 0; i < CITY_HUBS.length; i += 2) {
        const a = project(CITY_HUBS[i][0] * DEG, CITY_HUBS[i][1] * DEG, rot);
        const b = project(
          CITY_HUBS[(i + 3) % CITY_HUBS.length][0] * DEG,
          CITY_HUBS[(i + 3) % CITY_HUBS.length][1] * DEG,
          rot
        );
        if (a.z > 0.15 && b.z > 0.15) {
          const mx = (a.x + b.x) / 2;
          const my = (a.y + b.y) / 2 - 14;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.quadraticCurveTo(mx, my, b.x, b.y);
          ctx.strokeStyle =
            i % 4 === 0 ? "rgba(0, 201, 244, 0.36)" : "rgba(255, 79, 178, 0.32)";
          ctx.stroke();
        }
      }

      // 6. 3D spherical shading + inner atmospheric Fresnel rim
      const shade = ctx.createRadialGradient(
        cx - R * 0.32,
        cy - R * 0.32,
        R * 0.25,
        cx,
        cy,
        R
      );
      shade.addColorStop(0, "rgba(130, 232, 255, 0.12)");
      shade.addColorStop(0.72, "rgba(5, 10, 28, 0.08)");
      shade.addColorStop(0.92, "rgba(0, 198, 255, 0.45)");
      shade.addColorStop(1, "rgba(138, 225, 255, 0.88)");
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, size, size);

      ctx.restore();

      // 7. Soft outer atmospheric halo around the spinning sphere
      const halo = ctx.createRadialGradient(cx, cy, R * 0.94, cx, cy, R * 1.1);
      halo.addColorStop(0, "rgba(65, 205, 255, 0.55)");
      halo.addColorStop(0.55, "rgba(128, 88, 255, 0.22)");
      halo.addColorStop(1, "rgba(0, 198, 255, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.1, 0, Math.PI * 2);
      ctx.fill();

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
