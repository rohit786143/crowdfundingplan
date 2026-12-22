"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, useSpring, useMotionValue } from "framer-motion";

/**
 * 1. Top Neon Scroll Progress Bar (spring-smoothed 1:1 with wheel)
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-[2.5px] z-[60] origin-left pointer-events-none bg-gradient-to-r from-[#ff2e63] via-amber-400 via-purple-400 to-[#00FFA3] shadow-[0_0_12px_rgba(192,132,252,0.85)]"
    />
  );
}

/**
 * 2. Outcrowd-Style Scroll-Linked Zoom-In / Zoom-Out Section Wrapper
 *    Smoothly zooms IN as the section enters the viewport and zooms gently OUT as it leaves —
 *    reacting bidirectionally to scrolling UP and DOWN in real time.
 */
export function ScrollZoomSection({
  children,
  id,
  className = "",
}: {
  children: React.ReactNode;
  id?: string;
  className?: string;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    mass: 0.4,
  });

  // Zoom IN from 0.88 -> 1.0 as section enters center, then gently zoom OUT to 0.93 as it exits
  const scale = useTransform(smooth, [0, 0.25, 0.78, 1], [0.88, 1, 1, 0.93]);
  const opacity = useTransform(smooth, [0, 0.18, 0.84, 1], [0.25, 1, 1, 0.4]);
  const y = useTransform(smooth, [0, 0.25, 0.8, 1], [44, 0, 0, -28]);

  return (
    <motion.section
      ref={ref}
      id={id}
      style={{ scale, opacity, y }}
      className={`will-change-transform ${className}`}
    >
      {children}
    </motion.section>
  );
}

/**
 * 3. Outcrowd-Style Hero Scroll Zoom & Parallax Wrapper
 *    Left column gently zooms out while right emblem zooms in & glides as you scroll.
 */
export function HeroScrollStage({
  left,
  right,
  className = "",
}: {
  left: React.ReactNode;
  right: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  const leftScale = useTransform(smooth, [0, 1], [1, 0.88]);
  const leftY = useTransform(smooth, [0, 1], [0, 56]);
  const leftOpacity = useTransform(smooth, [0, 0.85, 1], [1, 0.55, 0.15]);

  const rightScale = useTransform(smooth, [0, 1], [1, 1.22]);
  const rightY = useTransform(smooth, [0, 1], [0, -36]);
  const rightOpacity = useTransform(smooth, [0, 0.9, 1], [1, 0.6, 0.2]);

  return (
    <section ref={ref} className={className}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        <motion.div
          style={{ scale: leftScale, y: leftY, opacity: leftOpacity }}
          className="lg:col-span-7 space-y-5 pt-2 sm:pt-4 will-change-transform origin-left"
        >
          {left}
        </motion.div>

        <motion.div
          style={{ scale: rightScale, y: rightY, opacity: rightOpacity }}
          className="lg:col-span-5 will-change-transform origin-center"
        >
          {right}
        </motion.div>
      </div>
    </section>
  );
}

/**
 * 4. Magnetic Interactive Wrapper (Outcrowd-style tactile pull toward cursor)
 */
export function MagneticWrap({
  children,
  strength = 0.24,
  className = "",
}: {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 260, damping: 18 });
  const y = useSpring(my, { stiffness: 260, damping: 18 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    mx.set(dx * strength);
    my.set(dy * strength);
  };

  const handleLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ x, y }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * 5. Outcrowd-Style Custom Trailing Cursor Ring & Interactive Hover Expansion
 *    Automatically disabled on touch devices so mobile stays 100% clean.
 */
export function OutcrowdCursor() {
  const [enabled, setEnabled] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [visible, setVisible] = useState(false);

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);

  const ringX = useSpring(rawX, { stiffness: 220, damping: 24, mass: 0.4 });
  const ringY = useSpring(rawY, { stiffness: 220, damping: 24, mass: 0.4 });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    if (!isFinePointer) return;
    setEnabled(true);

    const onMove = (e: MouseEvent) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      setVisible(true);

      const target = e.target as HTMLElement | null;
      const interactive = Boolean(
        target?.closest("a, button, input, select, .smart-card, [role='button']")
      );
      setHovering(interactive);
    };

    const onLeave = () => setVisible(false);

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [rawX, rawY]);

  if (!enabled || !visible) return null;

  return (
    <>
      {/* Outer Spring-Trailing Glowing Ring */}
      <motion.div
        style={{ x: ringX, y: ringY }}
        animate={{
          width: hovering ? 46 : 28,
          height: hovering ? 46 : 28,
          borderColor: hovering ? "rgba(192, 132, 252, 0.9)" : "rgba(56, 189, 248, 0.65)",
          backgroundColor: hovering ? "rgba(168, 85, 247, 0.12)" : "rgba(56, 189, 248, 0.04)",
        }}
        transition={{ duration: 0.18 }}
        className="fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] pointer-events-none z-[70] backdrop-blur-[1px]"
      />
      {/* Crisp Precision Center Dot */}
      <motion.div
        style={{ x: rawX, y: rawY }}
        animate={{ scale: hovering ? 1.5 : 1 }}
        transition={{ duration: 0.15 }}
        className="fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_10px_rgba(192,132,252,0.95)] pointer-events-none z-[71]"
      />
    </>
  );
}
