"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";

const MOTES = Array.from({ length: 18 }, (_, index) => ({
  left: (index * 53) % 100,
  start: -18 + ((index * 19) % 95),
  drift: (index % 2 === 0 ? 1 : -1) * (8 + (index % 5) * 6),
  delay: (index % 9) * 0.55,
  duration: 14 + (index % 7) * 2.1,
  size: 2 + (index % 4),
}));

const FLAKES = Array.from({ length: 10 }, (_, index) => ({
  left: (index * 71 + 6) % 100,
  start: -25 + ((index * 27) % 90),
  drift: (index % 2 === 0 ? 1 : -1) * (14 + (index % 4) * 8),
  delay: index * 0.7,
  duration: 16 + (index % 5) * 2.4,
  rotate: index % 2 === 0 ? 120 : -150,
  size: 6 + (index % 3) * 3,
}));

/** Soft ambient winter light for the open invitation. */
export function AmbientFrost() {
  const reduce = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted || reduce === true) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden" aria-hidden>
      {MOTES.map((mote, index) => (
        <motion.span
          key={`frost-${index}`}
          className="absolute rounded-full bg-[#f4f9fd]"
          style={{
            left: `${mote.left}%`,
            width: mote.size,
            height: mote.size,
            boxShadow: "0 0 10px 2px rgba(200, 220, 240, 0.75)",
          }}
          initial={{ y: `${mote.start}vh`, x: 0, opacity: 0.25 }}
          animate={{
            y: [`${mote.start}vh`, `${mote.start + 120}vh`],
            x: [0, mote.drift, 0],
            opacity: [0.1, 0.85, 0.2, 0.7, 0.1],
          }}
          transition={{
            duration: mote.duration,
            delay: mote.delay,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      ))}
      {FLAKES.map((flake, index) => (
        <motion.span
          key={`flake-${index}`}
          className="winter-flake"
          style={{ left: `${flake.left}%`, width: flake.size, height: flake.size }}
          initial={{ y: `${flake.start}vh`, rotate: 0, opacity: 0.35 }}
          animate={{
            y: [`${flake.start}vh`, `${flake.start + 125}vh`],
            x: [0, flake.drift, flake.drift / 2],
            rotate: [0, flake.rotate],
            opacity: [0.15, 0.7, 0.25],
          }}
          transition={{
            duration: flake.duration,
            delay: flake.delay,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      ))}
    </div>
  );
}

const BURST = Array.from({ length: 22 }, (_, index) => ({
  left: 18 + (index * 37) % 64,
  top: 22 + (index * 29) % 56,
  delay: (index % 8) * 0.08,
  size: 2 + (index % 3),
  driftX: (index % 2 === 0 ? 1 : -1) * (12 + (index % 5) * 8),
  driftY: -18 - (index % 6) * 6,
}));

/** Short sparkle burst while Intro_2 dissolves into the Hero. */
export function DissolveSparkles({ active }: { active: boolean }) {
  const reduce = useReducedMotion() === true;
  if (!active || reduce) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-[6] overflow-hidden" aria-hidden>
      {BURST.map((spark, index) => (
        <motion.span
          key={`spark-${index}`}
          className="absolute rounded-full bg-white"
          style={{
            left: `${spark.left}%`,
            top: `${spark.top}%`,
            width: spark.size,
            height: spark.size,
            boxShadow: "0 0 12px 3px rgba(230, 242, 255, 0.9)",
          }}
          initial={{ opacity: 0, scale: 0.4, x: 0, y: 0 }}
          animate={{
            opacity: [0, 1, 0.35, 0],
            scale: [0.4, 1.15, 0.9],
            x: [0, spark.driftX],
            y: [0, spark.driftY],
          }}
          transition={{
            duration: 1.2,
            delay: spark.delay,
            ease: [0.22, 1, 0.36, 1],
          }}
        />
      ))}
    </div>
  );
}
