"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { InvitationScroll } from "@/components/invitation-scroll";
import { LanguageSwitch } from "@/components/language-switch";
import { AmbientFrost } from "@/components/winter-sparkles";
import { weddingConfig } from "@/config/weddingConfig";
import { copy, type Language } from "@/lib/copy";

type Phase = "locked" | "revealing" | "open";
const settleEase = [0.16, 1, 0.3, 1] as const;
const MUSIC_TARGET_VOLUME = 0.65;
const MUSIC_FADE_MS = 1500;

export function Experience() {
  const [phase, setPhase] = useState<Phase>("locked");
  const [language, setLanguage] = useState<Language>("my");
  const [muted, setMuted] = useState(false);
  const reduce = useReducedMotion() === true;
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const mutedRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const fadeRafRef = useRef<number | null>(null);
  const phaseRef = useRef<Phase>("locked");
  const text = copy[language];

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  function cancelFade() {
    if (fadeRafRef.current !== null) {
      window.cancelAnimationFrame(fadeRafRef.current);
      fadeRafRef.current = null;
    }
  }

  function music() {
    if (!audioRef.current) {
      const audio = new Audio(weddingConfig.assets.music);
      audio.loop = true;
      audio.volume = 0;
      audio.preload = "auto";
      audioRef.current = audio;
    }
    return audioRef.current;
  }

  function fadeInVolume(audio: HTMLAudioElement) {
    cancelFade();
    if (reduce) {
      audio.volume = MUSIC_TARGET_VOLUME;
      return;
    }
    const start = performance.now();
    const from = audio.volume;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / MUSIC_FADE_MS);
      // Ease-out so the first moments stay soft as the lid opens.
      const eased = 1 - (1 - t) * (1 - t);
      audio.volume = from + (MUSIC_TARGET_VOLUME - from) * eased;
      if (t < 1) {
        fadeRafRef.current = window.requestAnimationFrame(tick);
      } else {
        fadeRafRef.current = null;
        audio.volume = MUSIC_TARGET_VOLUME;
      }
    };
    fadeRafRef.current = window.requestAnimationFrame(tick);
  }

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";

    const silence = () => {
      cancelFade();
      if (timerRef.current) window.clearTimeout(timerRef.current);
      const audio = audioRef.current;
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
        audio.volume = 0;
      }
      mutedRef.current = false;
      setMuted(false);
      setPhase("locked");
      window.scrollTo(0, 0);
    };

    const onVisibility = () => {
      const audio = audioRef.current;
      if (document.hidden) {
        audio?.pause();
        return;
      }
      if (
        audio &&
        !mutedRef.current &&
        phaseRef.current !== "locked" &&
        audio.paused
      ) {
        void audio.play().catch(() => {});
      }
    };

    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) window.location.reload();
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", silence);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      cancelFade();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", silence);
      window.removeEventListener("pageshow", onPageShow);
      const audio = audioRef.current;
      if (audio) {
        audio.pause();
        audioRef.current = null;
      }
    };
  }, [reduce]);

  useEffect(() => {
    document.body.style.overflow = phase === "open" ? "" : "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [phase]);

  useEffect(() => {
    document.documentElement.lang =
      language === "my" ? "my" : language === "ja" ? "ja" : "en";
  }, [language]);

  // Stable callbacks — language/mute re-renders must NOT recreate these
  // (that used to re-fire OpeningGate effects and restart the video on iOS).
  const unlock = useCallback(() => {
    if (phaseRef.current !== "locked") return;
    const audio = music();
    audio.muted = mutedRef.current;
    audio.volume = 0;
    void audio.play().then(() => {
      if (!mutedRef.current) fadeInVolume(audio);
    }).catch(() => {});
    setPhase("revealing");
    timerRef.current = window.setTimeout(
      () => setPhase("open"),
      weddingConfig.opening.failsafeMs,
    );
  }, [reduce]);

  const reveal = useCallback(() => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setPhase("open");
  }, []);

  function toggleMute() {
    const next = !mutedRef.current;
    mutedRef.current = next;
    setMuted(next);
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = next;
    if (next) {
      cancelFade();
      return;
    }
    if (phase !== "locked") {
      if (audio.volume < MUSIC_TARGET_VOLUME * 0.9) {
        fadeInVolume(audio);
      } else {
        audio.volume = MUSIC_TARGET_VOLUME;
      }
      void audio.play().catch(() => {});
    }
  }

  return (
    <div className="story-canvas min-h-screen w-full bg-[#E8F2F8]">
      <InvitationScroll
        language={language}
        phase={phase}
        onUnlock={unlock}
        onOpen={reveal}
      />
      <AmbientFrost />
      <motion.div
        className="pointer-events-none fixed inset-x-0 top-0 z-[70] bg-transparent shadow-none backdrop-blur-none"
        initial={reduce ? false : { opacity: 0, filter: "blur(6px)" }}
        animate={
          phase === "open"
            ? { opacity: 1, filter: "blur(0px)" }
            : { opacity: 0, filter: "blur(6px)" }
        }
        transition={{ duration: reduce ? 0 : 1.2, delay: 0, ease: settleEase }}
        aria-hidden={phase !== "open"}
        inert={phase !== "open"}
      >
        <div className="mx-auto flex w-full max-w-[480px] items-center justify-between gap-3 px-4 pt-[max(0.85rem,env(safe-area-inset-top))] pb-3">
          <LanguageSwitch language={language} onChange={setLanguage} />
          <button
            type="button"
            className="mute-button pointer-events-auto"
            onClick={toggleMute}
            aria-pressed={muted}
            aria-label={muted ? text.unmute : text.mute}
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
