"use client";

import Image from "next/image";
import { weddingConfig } from "@/config/weddingConfig";

const ASSETS = weddingConfig.assets;
const PORTRAIT = weddingConfig.heroPortrait;

/**
 * Hero underlay — always mounted at opacity-100 under the opening video.
 * Never unmounts / never dips opacity, so the dissolve never flashes blank.
 */
export function HeroScene({ phase }: { phase: "locked" | "revealing" | "open" }) {
  void phase;

  return (
    <div className="absolute inset-0 z-0 overflow-hidden bg-[#d7e6f0]">
      <Image
        src={ASSETS.hero}
        alt=""
        fill
        priority
        sizes="480px"
        className="object-cover object-center opacity-100"
      />

      <div
        className="pointer-events-none absolute z-[2] opacity-100"
        style={{
          top: PORTRAIT.top,
          left: PORTRAIT.left,
          width: PORTRAIT.size,
          aspectRatio: "1 / 1",
          transform: "translate(-50%, -50%)",
        }}
        aria-hidden
      >
        <div className="hero-portrait-frame relative h-full w-full overflow-hidden rounded-full">
          <Image
            src={ASSETS.introPortrait}
            alt=""
            fill
            sizes="160px"
            className="object-cover"
            style={{ objectPosition: PORTRAIT.objectPosition }}
            priority
          />
          <span className="hero-portrait-rim" aria-hidden />
        </div>
      </div>
    </div>
  );
}
