"use client";

import React, { useEffect, useRef } from "react";

export function HeroGlobeSpinner() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const size = 240;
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
    img.src = "/images/ref/hero-globe-equirect.jpg";

    let animId = 0;
    let cancelled = false;

    img.onload = () => {
      if (cancelled) return;

      const tw = img.naturalWidth || 512;
      const th = img.naturalHeight || 256;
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
      const rowOff = new Int32Array(countMax);
      const rimGlow = new Float32Array(countMax);
      const alphaLut = new Uint8Array(countMax);
      let nPix = 0;

      for (let y = 0; y < size; y++) {
        const dy = (y - cy) / R;
        const dy2 = dy * dy;
        for (let x = 0; x < size; x++) {
          const dx = (x - cx) / R;
          const r2 = dx * dx + dy2;
          if (r2 > 1.0) continue;

          const r = Math.sqrt(r2);
          const nz = Math.sqrt(Math.max(0, 1.0 - r2));
          const lon = Math.atan2(dx, nz) / (Math.PI * 2); // -0.25 .. +0.25
          const lat = Math.asin(Math.max(-1, Math.min(1, -dy)));
          const ty = Math.max(0, Math.min(th - 1, Math.round((0.5 - lat / Math.PI) * (th - 1))));

          // Smooth feathered edge (zero black border!) + luminous cyan Fresnel rim
          const edgeFade = r > 0.91 ? Math.max(0, (1.0 - r) / 0.09) : 1.0;
          const fresnel = Math.pow(1.0 - nz, 2.6) * 0.72;

          dstIdx[nPix] = (y * size + x) * 4;
          lonBase[nPix] = lon;
          rowOff[nPix] = ty * tw;
          rimGlow[nPix] = fresnel;
          alphaLut[nPix] = Math.round(edgeFade * 255);
          nPix++;
        }
      }

      const outImg = ctx.createImageData(size, size);
      const out = outImg.data;
      let rot = 0;

      const renderFrame = () => {
        if (cancelled) return;
        if (!prefersReduced) {
          rot = (rot + 0.0014) % 1.0;
        }

        for (let i = 0; i < nPix; i++) {
          let u = lonBase[i] + rot;
          u = u - Math.floor(u); // wrap [0, 1)
          const tx = Math.floor(u * tw);
          const sIdx = (rowOff[i] + tx) * 4;
          const dIdx = dstIdx[i];
          const rim = rimGlow[i];

          // Original globe RGB + soft cyan atmospheric rim light (no dark border)
          const r = tex[sIdx] + rim * 65;
          const g = tex[sIdx + 1] + rim * 195;
          const b = tex[sIdx + 2] + rim * 255;

          out[dIdx] = r > 255 ? 255 : r;
          out[dIdx + 1] = g > 255 ? 255 : g;
          out[dIdx + 2] = b > 255 ? 255 : b;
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
