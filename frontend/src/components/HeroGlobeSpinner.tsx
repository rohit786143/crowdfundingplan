"use client";

import React, { useEffect, useRef } from "react";

export function HeroGlobeSpinner() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const size = 320;
    canvas.width = size;
    canvas.height = size;
    const cx = size / 2;
    const cy = size / 2;
    const R = size * 0.485;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = "/images/ref/hero-globe-hd.jpg";

    let animId = 0;
    let cancelled = false;

    img.onload = () => {
      if (cancelled) return;

      const tw = 1024;
      const th = 512;
      const off = document.createElement("canvas");
      off.width = tw;
      off.height = th;
      const octx = off.getContext("2d");
      if (!octx) return;
      octx.drawImage(img, 0, 0, tw, th);
      const tex = octx.getImageData(0, 0, tw, th).data;

      // Precompute sphere pixel lookup table (only pixels inside circle)
      const countMax = size * size;
      const dstIdx = new Int32Array(countMax);
      const lonBase = new Float32Array(countMax);
      const row0Arr = new Int32Array(countMax);
      const row1Arr = new Int32Array(countMax);
      const fyArr = new Float32Array(countMax);
      const shadeArr = new Float32Array(countMax);
      const rimGlow = new Float32Array(countMax);
      const alphaLut = new Uint8Array(countMax);
      let nPix = 0;

      // Subtle 14-degree Earth axial tilt
      const tilt = (14 * Math.PI) / 180;
      const cosT = Math.cos(tilt);
      const sinT = Math.sin(tilt);

      for (let y = 0; y < size; y++) {
        const dy = (y - cy) / R;
        const dy2 = dy * dy;
        for (let x = 0; x < size; x++) {
          const dx = (x - cx) / R;
          const r2 = dx * dx + dy2;
          if (r2 > 1.0) continue;

          const r = Math.sqrt(r2);
          const nz0 = Math.sqrt(Math.max(0, 1.0 - r2));

          // Apply gentle axial tilt
          const ny = -dy * cosT + nz0 * sinT;
          const nz = dy * sinT + nz0 * cosT;

          const lon = Math.atan2(dx, nz) / (Math.PI * 2);
          const lat = Math.asin(Math.max(-1, Math.min(1, ny)));
          const v = (0.5 - lat / Math.PI) * (th - 1);
          const y0 = Math.max(0, Math.min(th - 1, Math.floor(v)));
          const y1 = Math.min(th - 1, y0 + 1);
          const fy = v - y0;

          // Crisp bright 3D directional lighting for crystal-clear continent & city-light visibility
          const light = Math.max(0.95, Math.min(1.32, 1.08 + (-dx * 0.2 - dy * 0.16 + nz0 * 0.22)));
          const edgeFade = r > 0.96 ? Math.max(0, (1.0 - r) / 0.04) : 1.0;
          const fresnel = Math.pow(1.0 - nz0, 3.0) * 0.65;

          dstIdx[nPix] = (y * size + x) * 4;
          lonBase[nPix] = lon;
          row0Arr[nPix] = y0 * tw;
          row1Arr[nPix] = y1 * tw;
          fyArr[nPix] = fy;
          shadeArr[nPix] = light;
          rimGlow[nPix] = fresnel;
          alphaLut[nPix] = Math.round(edgeFade * 255);
          nPix++;
        }
      }

      const outImg = ctx.createImageData(size, size);
      const out = outImg.data;
      let rot = 0.15;

      const renderFrame = () => {
        if (cancelled) return;
        if (!prefersReduced) {
          rot = (rot + 0.0012) % 1.0;
        }

        for (let i = 0; i < nPix; i++) {
          let u = lonBase[i] + rot;
          u = u - Math.floor(u);
          const fxFull = u * tw;
          const x0 = Math.floor(fxFull) % tw;
          const x1 = (x0 + 1) % tw;
          const fx = fxFull - Math.floor(fxFull);
          const fy = fyArr[i];
          const w00 = (1 - fx) * (1 - fy);
          const w10 = fx * (1 - fy);
          const w01 = (1 - fx) * fy;
          const w11 = fx * fy;

          const i00 = (row0Arr[i] + x0) * 4;
          const i10 = (row0Arr[i] + x1) * 4;
          const i01 = (row1Arr[i] + x0) * 4;
          const i11 = (row1Arr[i] + x1) * 4;

          const sh = shadeArr[i];
          const rim = rimGlow[i];

          // Crisp contrast & clarity boost while preserving exact Earth colors
          const rawR = tex[i00] * w00 + tex[i10] * w10 + tex[i01] * w01 + tex[i11] * w11;
          const rawG = tex[i00 + 1] * w00 + tex[i10 + 1] * w10 + tex[i01 + 1] * w01 + tex[i11 + 1] * w11;
          const rawB = tex[i00 + 2] * w00 + tex[i10 + 2] * w10 + tex[i01 + 2] * w01 + tex[i11 + 2] * w11;

          const r = ((rawR - 18) * 1.18 + 18) * sh + rim * 48;
          const g = ((rawG - 18) * 1.18 + 18) * sh + rim * 195;
          const b = ((rawB - 18) * 1.18 + 18) * sh + rim * 255;

          const dIdx = dstIdx[i];
          out[dIdx] = r < 0 ? 0 : r > 255 ? 255 : r;
          out[dIdx + 1] = g < 0 ? 0 : g > 255 ? 255 : g;
          out[dIdx + 2] = b < 0 ? 0 : b > 255 ? 255 : b;
          out[dIdx + 3] = alphaLut[i];
        }

        ctx.putImageData(outImg, 0, 0);
        if (!prefersReduced) {
          animId = requestAnimationFrame(renderFrame);
        }
      };

      renderFrame();
    };

    return () => {
      cancelled = true;
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="hero-globe-spinner"
    />
  );
}
