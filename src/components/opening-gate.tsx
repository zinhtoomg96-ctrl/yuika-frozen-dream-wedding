"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { DissolveSparkles } from "@/components/winter-sparkles";
import { weddingConfig } from "@/config/weddingConfig";

type Phase = "locked" | "revealing" | "open";

const ASSETS = weddingConfig.assets;
const HERO_FADE_MS = weddingConfig.opening.crossfadeMs;
const HERO_LEAD_MS = weddingConfig.opening.crossfadeLeadMs;
const TEXT_FADE_MS = weddingConfig.opening.textFadeMs;
const TAP_LABEL = weddingConfig.opening.tapLabel;
const INVITE_LINE = weddingConfig.opening.inviteLine;
const COUPLE_SCRIPT = weddingConfig.couple.display.hero;
const HEADER_TOP = weddingConfig.opening.headerTop;
const DISSOLVE_EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

function silenceVideo(video: HTMLVideoElement | null) {
  if (!video) return;
  video.muted = true;
  video.defaultMuted = true;
  video.loop = false;
  video.playsInline = true;
  video.setAttribute("playsinline", "true");
  video.setAttribute("webkit-playsinline", "true");
  video.setAttribute("disablepictureinpicture", "true");
  video.removeAttribute("loop");
  video.controls = false;
  video.preload = "auto";
}

/**
 * Transparent z-30 overlay over a permanently mounted Hero underlay.
 * Intro_v3.mp4 — opens once, waltzes, fades in the final 1.2s.
 * iOS Safari: no loop, pause on fade/end so it never snaps back to 0.0s.
 */
export function OpeningGate({
  phase,
  onUnlock,
  onOpen,
}: {
  phase: Phase;
  language?: string;
  onUnlock: () => void;
  onOpen: () => void;
}) {
  const reduce = useReducedMotion() === true;
  const videoRef = useRef<HTMLVideoElement>(null);
  const opened = useRef(false);
  const fadingToHero = useRef(false);
  /** Once fade-out begins, never restart / replay (iOS Safari guard). */
  const hasStartedFadeRef = useRef(false);
  const [videoOpacity, setVideoOpacity] = useState(1);
  const [videoFilter, setVideoFilter] = useState("blur(0px)");
  const [textOpacity, setTextOpacity] = useState(1);
  const [sparkles, setSparkles] = useState(false);
  const [mounted, setMounted] = useState(true);
  const [assetsReady, setAssetsReady] = useState(false);
  const [heroDissolving, setHeroDissolving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const video = videoRef.current;
    silenceVideo(video);

    const heroReady = new Promise<void>((resolve) => {
      const img = new window.Image();
      img.decoding = "async";
      img.onload = () => resolve();
      img.onerror = () => resolve();
      img.src = ASSETS.hero;
      if (img.complete) resolve();
    });

    const portraitReady = new Promise<void>((resolve) => {
      const img = new window.Image();
      img.decoding = "async";
      img.onload = () => resolve();
      img.onerror = () => resolve();
      img.src = ASSETS.introPortrait;
      if (img.complete) resolve();
    });

    const videoReady = new Promise<void>((resolve) => {
      if (!video) {
        resolve();
        return;
      }
      const done = () => {
        try {
          video.currentTime = 0;
        } catch {
          // Ignore seek before metadata.
        }
        resolve();
      };
      if (video.readyState >= 2) {
        done();
        return;
      }
      video.addEventListener("loadeddata", done, { once: true });
      video.addEventListener("canplaythrough", done, { once: true });
      try {
        video.load();
      } catch {
        done();
      }
      window.setTimeout(done, 5000);
    });

    void Promise.all([heroReady, portraitReady, videoReady]).then(() => {
      if (!cancelled) setAssetsReady(true);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (phase !== "locked") return;
    opened.current = false;
    fadingToHero.current = false;
    hasStartedFadeRef.current = false;
    setMounted(true);
    setVideoOpacity(1);
    setVideoFilter("blur(0px)");
    setTextOpacity(1);
    setSparkles(false);
    setHeroDissolving(false);
    const video = videoRef.current;
    if (!video) return;
    silenceVideo(video);
    video.pause();
    try {
      video.currentTime = 0;
    } catch {
      // Ignore seek before metadata.
    }
  }, [phase]);

  useEffect(() => {
    if (phase !== "revealing") return;

    setTextOpacity(0);

    if (reduce) {
      window.setTimeout(() => {
        setMounted(false);
        if (!opened.current) {
          opened.current = true;
          onOpen();
        }
      }, 40);
      return;
    }

    // Fresh reveal only — never rewind if fade already started (iOS).
    if (hasStartedFadeRef.current || fadingToHero.current) return;

    const video = videoRef.current;
    silenceVideo(video);
    fadingToHero.current = false;
    setMounted(true);
    setVideoOpacity(1);
    setVideoFilter("blur(0px)");
    setSparkles(false);
    setHeroDissolving(false);

    if (!video) {
      beginHeroDissolve();
      return;
    }

    try {
      if (video.currentTime > 0.02) video.currentTime = 0;
    } catch {
      // Ignore seek errors.
    }
    void video.play().catch(() => {
      beginHeroDissolve();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, reduce, onOpen]);

  function beginHeroDissolve() {
    if (hasStartedFadeRef.current || fadingToHero.current || opened.current) return;
    hasStartedFadeRef.current = true;
    fadingToHero.current = true;

    const video = videoRef.current;
    // Freeze on the current frame before iOS can snap to 0.0 on ended.
    if (video) {
      try {
        video.pause();
      } catch {
        // Ignore.
      }
    }

    setSparkles(true);
    // Enable transition while opacity is still 1, then fade on the next frame
    // so the browser always interpolates 1 → 0 (never jumps straight to 0).
    setHeroDissolving(true);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setVideoOpacity(0);
        setVideoFilter("blur(6px)");
      });
    });
    window.setTimeout(() => {
      const v = videoRef.current;
      if (v) {
        try {
          v.pause();
        } catch {
          // Ignore.
        }
      }
      setMounted(false);
      setSparkles(false);
      if (!opened.current) {
        opened.current = true;
        onOpen();
      }
    }, HERO_FADE_MS + 80);
  }

  function onTimeUpdate() {
    if (hasStartedFadeRef.current) return;
    const video = videoRef.current;
    if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;
    if (video.duration - video.currentTime <= HERO_LEAD_MS / 1000) {
      beginHeroDissolve();
    }
  }

  function onEnded() {
    const video = videoRef.current;
    // iOS Safari often seeks to 0 on ended — pause immediately and stay faded.
    if (video) {
      try {
        video.pause();
      } catch {
        // Ignore.
      }
    }
    setVideoOpacity(0);
    setVideoFilter("blur(6px)");
    if (!hasStartedFadeRef.current) {
      beginHeroDissolve();
    }
  }

  function tap() {
    if (phase !== "locked") return;
    onUnlock();
  }

  if (phase === "open" || !mounted) return null;

  const locked = phase === "locked";
  const showOverlayCopy = locked || phase === "revealing";
  const videoHidden = heroDissolving && videoOpacity === 0;

  return (
    <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden bg-transparent">
      {locked ? (
        <button
          type="button"
          className="pointer-events-auto absolute inset-0 z-40 cursor-pointer bg-transparent"
          aria-label={TAP_LABEL}
          onClick={tap}
        />
      ) : null}

      {/* Video only — no opaque plate. HeroScene (opacity-100) shows through as this fades. */}
      <video
        ref={videoRef}
        src={ASSETS.introFinal}
        muted
        playsInline
        preload="auto"
        controls={false}
        loop={false}
        disablePictureInPicture
        className={`frost-video pointer-events-none absolute inset-0 z-[4] h-full w-full object-cover object-center ${
          videoHidden ? "pointer-events-none opacity-0" : ""
        }`}
        style={{
          opacity: videoOpacity,
          filter: videoFilter,
          transition: heroDissolving
            ? `opacity ${HERO_FADE_MS / 1000}s ${DISSOLVE_EASE}, filter ${HERO_FADE_MS / 1000}s ${DISSOLVE_EASE}`
            : "none",
          willChange: heroDissolving ? "opacity, filter" : "auto",
          pointerEvents: "none",
        }}
        onTimeUpdate={onTimeUpdate}
        onEnded={onEnded}
        aria-hidden
      />

      <DissolveSparkles active={sparkles} />

      {showOverlayCopy ? (
        <div
          className="pointer-events-none absolute inset-0 z-[35]"
          style={{
            opacity: textOpacity,
            transition: `opacity ${TEXT_FADE_MS / 1000}s ease-out`,
          }}
          aria-hidden
        >
          <div
            className="absolute inset-x-0 flex flex-col items-center px-7 text-center"
            style={{ top: HEADER_TOP }}
          >
            <p className="font-cinzel text-[0.58rem] font-semibold uppercase tracking-[0.3em] text-[#5c3d10] [text-shadow:0_1px_10px_rgba(255,252,245,0.95),0_0_4px_rgba(255,255,255,0.85)] sm:text-[0.62rem]">
              {INVITE_LINE}
            </p>
            <div className="opening-heart-row mt-2.5 mb-1.5 flex items-center justify-center gap-3" aria-hidden>
              <span className="opening-heart-line" />
              <span className="opening-heart-glyph">♡</span>
              <span className="opening-heart-line" />
            </div>
            <p className="opening-script-name font-script text-5xl leading-none sm:text-6xl">
              {COUPLE_SCRIPT}
            </p>
          </div>

          <div className="absolute inset-x-0 bottom-[11%] flex justify-center px-6">
            <span
              className={`opening-tap-script font-script text-3xl leading-none ${assetsReady ? "is-ready" : ""}`}
            >
              {TAP_LABEL}
            </span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
