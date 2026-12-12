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
 * Intro_v3 plays EXACTLY once from Tap to Open — never via useEffect on
 * language/mute re-renders. When fade finishes, the <video> is unmounted.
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
  /** Strict one-shot: Tap → play() only once for the whole invitation session. */
  const hasStartedPlayRef = useRef(false);
  const hasStartedFadeRef = useRef(false);
  const openedRef = useRef(false);
  const fadeTimerRef = useRef<number | null>(null);

  const [isFadingOut, setIsFadingOut] = useState(false);
  const [isOpeningDone, setIsOpeningDone] = useState(false);
  const [videoOpacity, setVideoOpacity] = useState(1);
  const [videoFilter, setVideoFilter] = useState("blur(0px)");
  const [textOpacity, setTextOpacity] = useState(1);
  const [sparkles, setSparkles] = useState(false);
  const [assetsReady, setAssetsReady] = useState(false);

  // Preload hero/portrait/video poster only — NEVER call play() or seek here.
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
      const done = () => resolve();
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
      if (fadeTimerRef.current !== null) {
        window.clearTimeout(fadeTimerRef.current);
        fadeTimerRef.current = null;
      }
    };
  }, []);

  // Parent may reset to locked (pagehide). Only then allow a fresh session.
  useEffect(() => {
    if (phase !== "locked") return;
    if (hasStartedPlayRef.current || isOpeningDone) {
      // Already played this page lifetime — stay done / don't rewind mid-flight.
      return;
    }
    const video = videoRef.current;
    if (!video) return;
    silenceVideo(video);
    video.pause();
  }, [phase, isOpeningDone]);

  function finishOpening() {
    if (openedRef.current) return;
    openedRef.current = true;
    setIsOpeningDone(true);
    setSparkles(false);
    onOpen();
  }

  function beginHeroDissolve() {
    if (hasStartedFadeRef.current || isOpeningDone) return;
    hasStartedFadeRef.current = true;
    setIsFadingOut(true);
    setSparkles(true);

    const video = videoRef.current;
    if (video) {
      try {
        video.pause();
      } catch {
        // Ignore.
      }
    }

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setVideoOpacity(0);
        setVideoFilter("blur(6px)");
      });
    });

    if (fadeTimerRef.current !== null) window.clearTimeout(fadeTimerRef.current);
    fadeTimerRef.current = window.setTimeout(() => {
      fadeTimerRef.current = null;
      const v = videoRef.current;
      if (v) {
        try {
          v.pause();
        } catch {
          // Ignore.
        }
      }
      finishOpening();
    }, HERO_FADE_MS + 80);
  }

  function onTimeUpdate() {
    if (hasStartedFadeRef.current || !hasStartedPlayRef.current) return;
    const video = videoRef.current;
    if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;
    if (video.duration - video.currentTime <= HERO_LEAD_MS / 1000) {
      beginHeroDissolve();
    }
  }

  function onEnded() {
    const video = videoRef.current;
    if (video) {
      try {
        video.pause();
      } catch {
        // Ignore.
      }
    }
    setVideoOpacity(0);
    setVideoFilter("blur(6px)");
    if (!hasStartedFadeRef.current) beginHeroDissolve();
  }

  function tap() {
    // Strict one-time guard — ignore double-taps and parent re-renders.
    if (hasStartedPlayRef.current) return;
    if (phase !== "locked") return;
    hasStartedPlayRef.current = true;

    setTextOpacity(0);
    onUnlock();

    if (reduce) {
      finishOpening();
      return;
    }

    const video = videoRef.current;
    if (!video) {
      beginHeroDissolve();
      return;
    }

    silenceVideo(video);
    // Play once from the current paused frame (0.0 closed box). Do NOT seek.
    void video.play().catch(() => {
      beginHeroDissolve();
    });
  }

  // Entire gate gone after open completes.
  if (phase === "open" && isOpeningDone) return null;
  if (isOpeningDone && phase !== "locked") return null;

  const locked = phase === "locked" && !hasStartedPlayRef.current;
  const showOverlayCopy = textOpacity > 0 && !isOpeningDone;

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

      {/* Unmount video after dissolve — iOS cannot snap back to 0.0s. */}
      {!isOpeningDone ? (
        <video
          ref={videoRef}
          src={ASSETS.introFinal}
          muted
          playsInline
          preload="auto"
          controls={false}
          loop={false}
          disablePictureInPicture
          className="frost-video pointer-events-none absolute inset-0 z-[4] h-full w-full object-cover object-center"
          style={{
            opacity: videoOpacity,
            filter: videoFilter,
            transition: isFadingOut
              ? `opacity ${HERO_FADE_MS / 1000}s ${DISSOLVE_EASE}, filter ${HERO_FADE_MS / 1000}s ${DISSOLVE_EASE}`
              : "none",
            willChange: isFadingOut ? "opacity, filter" : "auto",
            pointerEvents: "none",
          }}
          onTimeUpdate={onTimeUpdate}
          onEnded={onEnded}
          aria-hidden
        />
      ) : null}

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
