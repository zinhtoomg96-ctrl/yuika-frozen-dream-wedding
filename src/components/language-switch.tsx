"use client";

import type { Language } from "@/lib/copy";

const LANGS = [
  { code: "my", label: "မြန်မာ", face: "font-padauk" },
  { code: "ja", label: "日本語", face: "font-mincho" },
  { code: "en", label: "English", face: "font-cinzel tracking-[0.08em]" },
] as const;

export function LanguageSwitch({
  language,
  onChange,
}: {
  language: Language;
  onChange: (language: Language) => void;
}) {
  return (
    <div
      className="lang-pill pointer-events-auto border border-[#5a7388]/30 bg-transparent shadow-none backdrop-blur-none"
      role="group"
      aria-label="Language"
    >
      {LANGS.map((item) => (
        <button
          key={item.code}
          type="button"
          onClick={() => onChange(item.code)}
          className={`${item.face} text-[#3d5568] [text-shadow:0_1px_6px_rgba(244,248,251,0.9)]`}
          aria-pressed={language === item.code}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
