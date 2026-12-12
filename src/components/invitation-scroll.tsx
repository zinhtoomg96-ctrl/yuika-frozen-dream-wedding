"use client";

import { ChevronDown, MapPin } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { HeroScene } from "@/components/hero-scene";
import { OpeningGate } from "@/components/opening-gate";
import { PhotoGallery } from "@/components/photo-gallery";
import { weddingConfig } from "@/config/weddingConfig";
import { WEDDING_AT, MAPS_URL, copy, type Language } from "@/lib/copy";

const inkEase = [0.22, 1, 0.36, 1] as const;
const ASSETS = weddingConfig.assets;
const DATE_TOP = weddingConfig.heroDatePlacement.top;
const COUNTDOWN_LEFTS = weddingConfig.countdownCenters;
const COUNTDOWN_TOP = weddingConfig.countdownTop;
const INK_DURATION = 1.5;
const INK_STAGGER = 0.4;

const GOOGLE_SHEET_WEBHOOK_URL = weddingConfig.rsvp.googleSheetWebhookUrl;
const RSVP_DEADLINE_AT = weddingConfig.event.rsvpDeadlineAt;
const RSVP_SENT_KEY = weddingConfig.rsvp.localStorageKey;

const DEADLINE_CLOSED_MESSAGE = {
  my: "မင်္ဂလာပွဲ တက်ရောက် မရောက် ဖြည့်သည့်ဖောင်သည် သတ်မှတ်ထားသည့်ရက်ကျော်သွားသည့်အတွက်ကြောင့် တက်ရောက်မည်ဆိုပါက သတို့သား၊ သတို့သမီးအားတိုက်ရိုက် အကြောင်းကြားပေးပါရန် မေတ္တာရပ်ခံအပ်ပါသည် ခင်ဗျာ/ရှင်",
  ja: "ご出欠回答の受付期限を過ぎておりますため、ご出席をご希望される場合は、新郎新婦へ直接ご連絡くださいますようお願い申し上げます。",
  en: "The deadline for submitting the RSVP form has passed. If you wish to attend the wedding, we kindly ask that you notify the bride and groom directly.",
} as const;

const THANK_YOU_MESSAGE = {
  my: "မင်္ဂလာပွဲ ဖိတ်ကြားမှုကို အချိန်ပေးပြီး အကြောင်းပြန်ပေးတဲ့အတွက် အထူးပင်ကျေးဇူးတင်ရှိပါတယ်။\nကျွန်တော်/ကျွန်မတို့ရဲ့ အမှတ်တရနေ့လေးမှာ အတူတကွ ပျော်ရွှင်စွာ ဆင်နွှဲနိုင်ဖို့ မျှော်လင့်နေပါတယ်",
  ja: "このたびはご多用の中、ご出欠のお返事をいただき誠にありがとうございます。\n大切な記念の一日を皆様と共に楽しく過ごせますことを、心より楽しみにしております。",
  en: "Thank you very much for taking the time to RSVP to our wedding invitation.\nWe look forward to celebrating this memorable day joyfully together with you.",
} as const;

const DUPLICATE_MESSAGE = {
  my: "လူကြီးမင်း၏ အမည်/ဖုန်းနံပါတ်ဖြင့် စာရင်းသွင်းပြီး ဖြစ်ပါသည်။ အထူးကျေးဇူးတင်ရှိပါသည်။",
  ja: "すでにご回答が登録されております。誠にありがとうございます。",
  en: "Your RSVP has already been recorded. Thank you very much.",
} as const;

function accompanyingCount(value: string) {
  return value
    .split(/,|၊|&|နှင့်|\n/)
    .map((name) => name.trim())
    .filter((name) => name.length > 0).length;
}

function useCountdown(target: string) {
  const [parts, setParts] = useState<[number, number, number, number] | null>(null);

  useEffect(() => {
    const tick = () => {
      const distance = Math.max(0, new Date(target).getTime() - Date.now());
      const days = Math.floor(distance / 86400000);
      const hours = Math.floor((distance % 86400000) / 3600000);
      const minutes = Math.floor((distance % 3600000) / 60000);
      const seconds = Math.floor((distance % 60000) / 1000);
      setParts([days, hours, minutes, seconds]);
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [target]);

  return parts;
}

function face(language: Language) {
  if (language === "my") return "font-padauk";
  if (language === "ja") return "font-mincho";
  return "font-display";
}

const inkParent = (reduce: boolean, stagger = INK_STAGGER, delayChildren = 0.08) => ({
  hidden: {},
  visible: {
    transition: reduce
      ? { duration: 0 }
      : { staggerChildren: stagger, delayChildren },
  },
});

const inkChild = (reduce: boolean, duration = INK_DURATION) => ({
  hidden: reduce
    ? { opacity: 1, filter: "blur(0px)", scale: 1 }
    : { opacity: 0, filter: "blur(8px)", scale: 0.985 },
  visible: {
    opacity: 1,
    filter: "blur(0px)",
    scale: 1,
    transition: { duration: reduce ? 0 : duration, ease: inkEase },
  },
});

const rsvpField = (reduce: boolean) => inkChild(reduce);

const letterpressEase = [0.22, 1, 0.36, 1] as const;
const LETTERPRESS_DURATION = 1.4;
const LETTERPRESS_STAGGER = 0.25;
const letterpressEmboss =
  "0 1px 1px rgba(255,255,255,0.85), 0 2px 4px rgba(90, 120, 150, 0.18)";
const letterpressSunken =
  "0 0 12px rgba(244, 248, 251, 0.95), 0 0 4px rgba(232, 242, 248, 0.9)";

function LetterCard({
  language,
  title,
  letter,
  script,
  reduce,
}: {
  language: Language;
  title: string;
  letter: string;
  script: string;
  reduce: boolean;
}) {
  const isJa = language === "ja";
  const isEn = language === "en";
  const cardRef = useRef<HTMLDivElement>(null);
  const [inkInView, setInkInView] = useState(false);
  const rows = [
    { key: "title", text: title, size: "title" as const, blank: false },
    ...letter.split("\n").map((text, index) => ({
      key: `line-${index}`,
      text,
      size: "body" as const,
      blank: text.trim() === "",
    })),
  ];
  const overlayPadding = isJa ? "px-[11.5%]" : isEn ? "px-[13%]" : "px-[15%]";
  const copySizeClass = isJa
    ? "text-[3.05cqw] !leading-[1.66]"
    : isEn
      ? "text-[3.35cqw] !leading-[1.72] break-normal [overflow-wrap:normal] hyphens-none"
      : "text-[2.95cqw] leading-[1.72]";
  const reveal = reduce || inkInView;

  useEffect(() => {
    if (reduce) {
      setInkInView(true);
      return;
    }
    const node = cardRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting && entry.intersectionRatio >= 0.25) {
          setInkInView(true);
          observer.disconnect();
        }
      },
      { threshold: [0.25, 0.5, 0.75, 1] },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [reduce, language]);

  let lineIndex = 0;

  return (
    <div
      ref={cardRef}
      className="relative mx-auto my-6 aspect-[2/3] w-[92%] overflow-hidden"
    >
      <Image
        src={ASSETS.invitation}
        alt=""
        fill
        className="object-cover object-center"
        sizes="440px"
      />
      <div
        className={`absolute inset-x-0 top-[22%] bottom-[10%] z-10 flex flex-col items-center justify-start ${overlayPadding} text-center overflow-visible`}
      >
        <div className="mx-auto flex w-full min-h-0 min-w-0 flex-col items-center justify-start overflow-visible text-center">
          <h2 className="sr-only">{title}</h2>
          <p className="sr-only whitespace-pre-line">{letter}</p>
          <div className={`floral-copy w-full text-center text-[#3d5568] ${copySizeClass} ${script}`}>
            {rows.map((row) => {
              if (row.blank) {
                return <span key={row.key} className="block h-[0.42em]" />;
              }
              const staggerDelay = lineIndex * LETTERPRESS_STAGGER;
              lineIndex += 1;
              const isCoupleLine =
                (isJa && row.text.trim() === weddingConfig.couple.display.ja) ||
                (isEn && row.text.trim() === weddingConfig.couple.display.en);
              const rowClass =
                row.size === "title"
                  ? isEn
                    ? "mb-[2cqw] overflow-visible pt-[0.35em] text-[4.6cqw] font-bold tracking-[0.04em] text-[#5a7388] !leading-[1.45]"
                    : "mb-[2cqw] overflow-visible pt-[0.35em] text-[4.25cqw] font-bold tracking-[0.04em] text-[#5a7388] !leading-[1.55]"
                  : isCoupleLine
                    ? isEn
                      ? "mt-[1.2cqw] whitespace-nowrap text-[3.85cqw] font-semibold !leading-[1.5]"
                      : "whitespace-nowrap text-[3.05cqw] font-semibold !leading-[1.66]"
                    : isJa
                      ? "text-[3.05cqw] !leading-[1.66]"
                      : isEn
                        ? "text-[3.35cqw] !leading-[1.72] break-normal [overflow-wrap:normal] hyphens-none"
                        : "text-[2.95cqw] !leading-[1.72]";

              return (
                <span
                  key={row.key}
                  className="block w-full min-w-0 overflow-hidden"
                  style={{
                    maskImage:
                      "linear-gradient(to bottom, #000 0%, #000 72%, transparent 100%)",
                    WebkitMaskImage:
                      "linear-gradient(to bottom, #000 0%, #000 72%, transparent 100%)",
                  }}
                >
                  <motion.span
                    className={`block w-full min-w-0 ${rowClass} ${
                      isJa || isEn
                        ? isCoupleLine
                          ? "whitespace-nowrap"
                          : "whitespace-normal break-normal [overflow-wrap:normal] hyphens-none"
                        : "whitespace-pre-line"
                    }`}
                    initial={false}
                    animate={
                      reveal
                        ? {
                            opacity: 1,
                            y: 0,
                            scale: 1,
                            filter: "blur(0px)",
                            textShadow: letterpressEmboss,
                          }
                        : {
                            opacity: 0,
                            y: 12,
                            scale: 0.97,
                            filter: "blur(4px)",
                            textShadow: letterpressSunken,
                          }
                    }
                    transition={{
                      duration: reduce ? 0 : LETTERPRESS_DURATION,
                      ease: letterpressEase,
                      delay: reduce || !reveal ? 0 : staggerDelay,
                    }}
                  >
                    {row.text}
                  </motion.span>
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function venueRise(reduce: boolean, delay: number) {
  return {
    initial: reduce ? (false as const) : { opacity: 0, y: 26 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.2 as const },
    transition: {
      duration: reduce ? 0 : 0.9,
      ease: "easeOut" as const,
      delay: reduce ? 0 : delay,
    },
  };
}

const UNIT_GLOSS = ["DAYS", "HOURS", "MINUTES", "SECONDS"] as const;

export function InvitationScroll({
  language,
  phase,
  onUnlock,
  onOpen,
}: {
  language: Language;
  phase: "locked" | "revealing" | "open";
  onUnlock: () => void;
  onOpen: () => void;
}) {
  const text = copy[language];
  const script = face(language);
  const parts = useCountdown(WEDDING_AT);
  const reduce = useReducedMotion() === true;
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isDuplicate, setIsDuplicate] = useState(false);
  const [deadlineClosed, setDeadlineClosed] = useState(false);
  const [sending, setSending] = useState(false);
  const [company, setCompany] = useState("");
  const [hasChildren, setHasChildren] = useState(false);
  const [childDetails, setChildDetails] = useState("");
  const guestTotal = 1 + accompanyingCount(company);
  const labelClass = `field-label text-xs font-medium leading-relaxed text-[#3d5568] ${script}`;
  const inputClass =
    "field frost-glass text-xs leading-relaxed text-[#3d5568] sm:text-sm placeholder:text-xs placeholder:text-[#5a7388]/70";
  const choiceClass = `choice frost-glass-choice !px-3 !py-2.5 !text-[12px] leading-normal font-normal text-[#3d5568] ${script}`;
  const showClosedNotice = deadlineClosed && !isSubmitted && !isDuplicate;
  const noticeClass = `mt-8 whitespace-pre-line rounded-xl border border-[#b8c9d9]/70 bg-white/80 p-6 text-center leading-relaxed text-[#3d5568] shadow-sm backdrop-blur-sm ${script}`;
  const frostPill =
    "rounded-2xl border border-[#b8c9d9]/70 bg-white/80 shadow-sm backdrop-blur-sm";

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(RSVP_SENT_KEY);
      if (stored === "duplicate") setIsDuplicate(true);
      else if (stored === "success" || stored === "1") setIsSubmitted(true);
    } catch {
      // Private browsing can block storage.
    }
    setDeadlineClosed(Date.now() > new Date(RSVP_DEADLINE_AT).getTime());
  }, []);

  async function onReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;

    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const side = String(data.get("side") ?? "");
    const attendance = String(data.get("attendance") ?? "");
    const accompanyingGuests = company.trim();
    const totalGuests = guestTotal;
    const hasChildrenValue = hasChildren ? "yes" : "no";
    const childDetailsValue = hasChildren ? childDetails.trim() : "";
    const dietary = String(data.get("diet") ?? "").trim();

    setSending(true);

    try {
      const response = await fetch(GOOGLE_SHEET_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          name,
          phone,
          email,
          side,
          attendance,
          accompanyingGuests,
          totalGuests,
          hasChildren: hasChildrenValue,
          childDetails: childDetailsValue,
          dietary,
        }),
      });
      const result = (await response.json()) as { status?: string };
      if (result.status === "duplicate") {
        try {
          window.localStorage.setItem(RSVP_SENT_KEY, "duplicate");
        } catch {
          // Private browsing can block storage.
        }
        setIsDuplicate(true);
      } else if (result.status === "success") {
        try {
          window.localStorage.setItem(RSVP_SENT_KEY, "success");
        } catch {
          // Private browsing can block storage.
        }
        setIsSubmitted(true);
      }
    } catch {
      // Leave the form open when the sheet cannot be read.
    } finally {
      setSending(false);
    }
  }

  return (
    <article className="story-canvas @container relative z-10 mx-auto w-full max-w-[480px] overflow-x-clip bg-[#E8F2F8] text-[#3d5568] shadow-[0_0_40px_rgba(90,120,150,0.12)]">
      {/* a) Hero — two-stage music box dissolves into Intro.PNG */}
      <section
        className="relative h-[100dvh] min-h-[100dvh] w-full overflow-hidden bg-[#d7e6f0]"
        aria-label={text.couple}
      >
        <HeroScene phase={phase} />
        <OpeningGate
          phase={phase}
          onUnlock={onUnlock}
          onOpen={onOpen}
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[15] h-[12%] bg-gradient-to-b from-transparent to-[#E8F2F8]"
          aria-hidden
        />

        {/* Always opacity-100 under the video so dissolve never flashes blank. */}
        <p
          className={`pointer-events-none absolute inset-x-0 z-20 px-[8%] text-center text-[12px] font-medium leading-snug tracking-[0.03em] text-[#3d5568] opacity-100 [text-shadow:0_1px_12px_rgba(244,248,251,0.95),0_0_6px_rgba(232,242,248,0.9),0_1px_2px_rgba(255,255,255,0.9)] sm:text-[13px] ${
            language === "en" ? "font-cinzel tracking-[0.12em]" : script
          }`}
          style={{ top: DATE_TOP }}
          aria-hidden={phase !== "open"}
        >
          {text.heroDateLine}
        </p>

        <div
          className="absolute inset-x-0 bottom-[5%] z-20 flex justify-center px-6 text-center opacity-100"
          style={{ pointerEvents: phase === "open" ? "auto" : "none" }}
          aria-hidden={phase !== "open"}
          inert={phase !== "open"}
        >
          <button
            type="button"
            className={`pointer-events-auto inline-flex items-center gap-2 rounded-full border border-[#C9B48A]/60 bg-[#F4F8FB]/88 px-4 py-2 text-xs leading-relaxed text-[#5a7388] shadow-[0_8px_22px_rgba(90,120,150,0.12)] ${language === "en" ? "font-cinzel tracking-[0.18em] uppercase" : script}`}
            onClick={() =>
              document.getElementById("invitation")?.scrollIntoView({ behavior: "smooth" })
            }
          >
            {text.scroll}
            <ChevronDown className="h-4 w-4" aria-hidden />
          </button>
        </div>
      </section>

      <motion.div
        inert={phase !== "open"}
        initial={reduce ? false : { opacity: 0 }}
        animate={phase === "open" ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration: reduce ? 0 : 0.8, delay: reduce ? 0 : 0.15, ease: inkEase }}
      >
        {/* b) Invitation Letter */}
        <section id="invitation" className="relative px-1 py-4">
          <LetterCard
            key={language}
            language={language}
            title={text.formalTitle}
            letter={text.formal}
            script={script}
            reduce={reduce}
          />
        </section>

        {/* c) Schedule & Venue — Venue.png as atmospheric backdrop */}
        <section id="venue" className="relative overflow-hidden px-6 py-12">
          <div className="story-dissolve absolute inset-0" aria-hidden>
            <Image
              src={ASSETS.venue}
              alt=""
              fill
              className="object-cover object-center opacity-40"
              sizes="480px"
            />
            <div className="absolute inset-0 bg-[#E8F2F8]/55" />
          </div>

          <div className="relative z-10">
            <motion.div className="mb-5 text-center" {...venueRise(reduce, 0)}>
              <h2 className={`text-xl leading-relaxed text-[#3d5568] sm:text-2xl ${script}`}>
                {text.venueTitle}
              </h2>
            </motion.div>

            <motion.div
              className="relative mb-6 aspect-[16/10] w-full overflow-hidden rounded-sm"
              {...venueRise(reduce, 0.3)}
            >
              <Image
                src={ASSETS.venue}
                alt={weddingConfig.venue.name}
                fill
                className="object-cover object-center"
                sizes="440px"
              />
            </motion.div>

            <motion.p
              className={`mx-auto max-w-xs text-center text-[15px] leading-loose text-[#5a7388] ${script}`}
              {...venueRise(reduce, 0.6)}
            >
              {text.dateLine}
            </motion.p>
            <motion.p
              className={`mx-auto max-w-xs text-center text-[15px] leading-loose text-[#5a7388] ${script}`}
              {...venueRise(reduce, 0.9)}
            >
              {text.schedule}
            </motion.p>
            <motion.div
              className="mx-auto mt-5 h-px w-20 bg-gradient-to-r from-transparent via-[#C9B48A]/80 to-transparent"
              aria-hidden
              {...venueRise(reduce, 1.2)}
            />

            <ol className="timeline mx-auto mt-7 max-w-sm">
              {text.beats.map((beat, beatIndex) => {
                const base = 1.5 + beatIndex * 0.9;
                return (
                  <li key={`${beat.time}-${beat.title}`} className="space-y-0.5">
                    <motion.p
                      className={`text-xs leading-relaxed text-[#8a9aaa] ${language === "en" ? "font-cinzel tracking-[0.16em] uppercase" : script}`}
                      {...venueRise(reduce, base)}
                    >
                      {beat.time}
                    </motion.p>
                    <motion.p
                      className={`text-[15px] leading-loose text-[#3d5568] ${script}`}
                      {...venueRise(reduce, base + 0.3)}
                    >
                      {beat.title}
                    </motion.p>
                    <motion.p
                      className={`text-[15px] leading-loose text-[#5a7388] ${script}`}
                      {...venueRise(reduce, base + 0.6)}
                    >
                      {beat.detail}
                    </motion.p>
                  </li>
                );
              })}
            </ol>

            <motion.p
              className={`mt-8 text-center text-xs leading-relaxed text-[#8a9aaa] ${language === "en" ? "font-cinzel tracking-[0.16em] uppercase" : script}`}
              {...venueRise(reduce, 1.5 + text.beats.length * 0.9)}
            >
              {text.addressLabel}
            </motion.p>
            <motion.p
              className={`mt-1.5 text-center font-medium text-[15px] leading-loose text-[#3d5568] ${script}`}
              {...venueRise(reduce, 1.8 + text.beats.length * 0.9)}
            >
              {weddingConfig.venue.name}
            </motion.p>
            <motion.p
              className={`mt-1 whitespace-pre-line text-center text-[15px] leading-loose text-[#3d5568] ${script}`}
              {...venueRise(reduce, 2.1 + text.beats.length * 0.9)}
            >
              {text.address}
            </motion.p>
            <motion.div
              className="mt-5 text-center"
              {...venueRise(reduce, 2.4 + text.beats.length * 0.9)}
            >
              <motion.a
                href={MAPS_URL}
                target="_blank"
                rel="noreferrer"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                className={`gold-shimmer inline-flex items-center gap-2 rounded-full border border-[#C9B48A] bg-[#F4F8FB]/88 px-4 py-2 text-[15px] leading-loose text-[#3d5568] ${script}`}
              >
                <MapPin className="h-4 w-4" aria-hidden />
                {text.maps}
              </motion.a>
            </motion.div>
          </div>
        </section>

        {/* d) Photo Gallery */}
        <PhotoGallery language={language} />

        {/* e) Countdown — numbers centered in the 4 winter frames */}
        <section
          id="countdown"
          className="relative w-full overflow-x-clip px-1 py-6 text-center"
          aria-label="Countdown"
        >
          <motion.div
            className="relative mx-auto my-4 aspect-[1419/704] w-[94%] overflow-hidden"
            initial={
              reduce ? false : { opacity: 0, filter: "blur(8px)", scale: 0.985 }
            }
            whileInView={{ opacity: 1, filter: "blur(0px)", scale: 1 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: reduce ? 0 : INK_DURATION, ease: inkEase }}
          >
            <Image
              src={ASSETS.countdown}
              alt=""
              fill
              className="object-cover object-center"
              sizes="450px"
            />
            <motion.dl
              className="pointer-events-none absolute inset-0 z-10"
              initial={reduce ? false : "hidden"}
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={inkParent(reduce, INK_STAGGER, 0.2)}
            >
              {(parts ?? [0, 0, 0, 0]).map((value, index) => (
                <div
                  key={UNIT_GLOSS[index]}
                  className="absolute"
                  style={{
                    left: COUNTDOWN_LEFTS[index],
                    top: COUNTDOWN_TOP,
                    transform: "translate(-50%, -50%)",
                  }}
                >
                  <motion.dd
                    className={`countdown-figure m-0 flex items-center justify-center bg-transparent font-serif font-semibold text-[6.5cqw] leading-none text-[#4a6578] tabular-nums ${reduce ? "" : "countdown-breathe"}`}
                    variants={inkChild(reduce)}
                  >
                    {parts ? String(value).padStart(2, "0") : "—"}
                  </motion.dd>
                  <dt className="sr-only">{text.units[index]}</dt>
                </div>
              ))}
            </motion.dl>
          </motion.div>
        </section>

        {/* f) Transparent Frosted RSVP */}
        <motion.section
          id="rsvp"
          className="relative overflow-hidden"
          initial={
            reduce ? false : { opacity: 0, filter: "blur(8px)", scale: 0.985 }
          }
          whileInView={{ opacity: 1, filter: "blur(0px)", scale: 1 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: reduce ? 0 : INK_DURATION, ease: inkEase }}
        >
          <div className="story-dissolve absolute inset-0" aria-hidden>
            <Image
              src={ASSETS.rsvp}
              alt=""
              fill
              className="object-cover object-center"
              sizes="480px"
            />
          </div>
          <motion.div
            className="relative z-10 px-6 py-14"
            initial={reduce ? false : "hidden"}
            whileInView="visible"
            viewport={{ once: true, amount: 0.08 }}
            variants={inkParent(reduce, INK_STAGGER, 0.1)}
          >
            {isSubmitted || isDuplicate || deadlineClosed ? null : (
              <motion.div variants={rsvpField(reduce)} className="mb-4 flex justify-center">
                <span
                  className={`inline-flex max-w-full items-center justify-center gap-2 ${frostPill} px-4 py-2 text-center text-xs font-medium leading-relaxed text-[#3d5568] sm:text-[13px] ${script}`}
                >
                  {text.rsvpDeadline}
                </span>
              </motion.div>
            )}
            <motion.div variants={rsvpField(reduce)} className="mb-2 flex justify-center">
              <h2
                className={`${frostPill} px-4 py-2 text-center text-xl leading-relaxed text-[#3d5568] sm:text-2xl ${script}`}
              >
                {text.rsvpTitle}
              </h2>
            </motion.div>
            {isSubmitted ? (
              <motion.p variants={rsvpField(reduce)} className={noticeClass}>
                {THANK_YOU_MESSAGE[language]}
              </motion.p>
            ) : isDuplicate ? (
              <motion.p variants={rsvpField(reduce)} className={noticeClass}>
                {DUPLICATE_MESSAGE[language]}
              </motion.p>
            ) : showClosedNotice ? (
              <motion.p variants={rsvpField(reduce)} className={noticeClass}>
                {DEADLINE_CLOSED_MESSAGE[language]}
              </motion.p>
            ) : (
              <motion.form
                className="mt-8 space-y-3.5"
                onSubmit={onReply}
                variants={inkParent(reduce, INK_STAGGER, 0)}
              >
                <motion.p
                  variants={rsvpField(reduce)}
                  className={`mx-auto max-w-[92%] ${frostPill} px-4 py-2 text-center text-[15px] leading-loose text-[#3d5568] ${script}`}
                >
                  {text.rsvpLead}
                </motion.p>
                <motion.label variants={rsvpField(reduce)} className="block">
                  <span className={labelClass}>{text.fullName}</span>
                  <input className={inputClass} name="name" required autoComplete="name" />
                </motion.label>
                <motion.label variants={rsvpField(reduce)} className="block">
                  <span className={labelClass}>{text.phone}</span>
                  <input
                    className={inputClass}
                    name="phone"
                    required
                    placeholder={text.phoneHint}
                    autoComplete="tel"
                  />
                </motion.label>
                <motion.label variants={rsvpField(reduce)} className="block">
                  <span className={labelClass}>{text.email}</span>
                  <input
                    className={inputClass}
                    type="email"
                    name="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder={text.emailHint}
                  />
                </motion.label>
                <motion.fieldset
                  variants={inkParent(reduce, INK_STAGGER, 0)}
                  className="grid grid-cols-2 gap-2"
                >
                  <legend className="sr-only">Side</legend>
                  <motion.label variants={rsvpField(reduce)} className={choiceClass}>
                    <input className="h-3 w-3 shrink-0" type="radio" name="side" value="groom" required />
                    {text.groom}
                  </motion.label>
                  <motion.label variants={rsvpField(reduce)} className={choiceClass}>
                    <input className="h-3 w-3 shrink-0" type="radio" name="side" value="bride" />
                    {text.bride}
                  </motion.label>
                </motion.fieldset>
                <motion.fieldset
                  variants={inkParent(reduce, INK_STAGGER, 0)}
                  className="grid gap-2"
                >
                  <legend className="sr-only">Attendance</legend>
                  <motion.label variants={rsvpField(reduce)} className={choiceClass}>
                    <input className="h-3 w-3 shrink-0" type="radio" name="attendance" value="accept" required />
                    {text.accept}
                  </motion.label>
                  <motion.label variants={rsvpField(reduce)} className={choiceClass}>
                    <input className="h-3 w-3 shrink-0" type="radio" name="attendance" value="decline" />
                    {text.decline}
                  </motion.label>
                </motion.fieldset>
                <motion.label variants={rsvpField(reduce)} className="block">
                  <span className={labelClass}>{text.accompanying}</span>
                  <textarea
                    className={`${inputClass} min-h-16 resize-y`}
                    name="accompanying"
                    placeholder={text.accompanyingHint}
                    value={company}
                    onChange={(event) => setCompany(event.target.value)}
                  />
                </motion.label>
                <motion.fieldset
                  variants={inkParent(reduce, INK_STAGGER, 0)}
                  className="grid grid-cols-2 gap-2"
                >
                  <motion.legend
                    variants={rsvpField(reduce)}
                    className={`col-span-2 ${labelClass}`}
                  >
                    {text.children}
                  </motion.legend>
                  <motion.label variants={rsvpField(reduce)} className={choiceClass}>
                    <input
                      className="h-3 w-3 shrink-0"
                      type="radio"
                      name="hasChildren"
                      value="no"
                      checked={!hasChildren}
                      onChange={() => {
                        setHasChildren(false);
                        setChildDetails("");
                      }}
                    />
                    {text.childrenNo}
                  </motion.label>
                  <motion.label variants={rsvpField(reduce)} className={choiceClass}>
                    <input
                      className="h-3 w-3 shrink-0"
                      type="radio"
                      name="hasChildren"
                      value="yes"
                      checked={hasChildren}
                      onChange={() => setHasChildren(true)}
                    />
                    {text.childrenYes}
                  </motion.label>
                </motion.fieldset>
                <AnimatePresence initial={false}>
                  {hasChildren ? (
                    <motion.div
                      key="child-details"
                      className="overflow-hidden"
                      initial={reduce ? false : { opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
                      transition={{ duration: reduce ? 0 : 0.35, ease: inkEase }}
                    >
                      <label className="block">
                        <span className={labelClass}>{text.childDetails}</span>
                        <input
                          className={inputClass}
                          name="childDetails"
                          required
                          placeholder={text.childDetailsHint}
                          value={childDetails}
                          autoComplete="off"
                          onChange={(event) => setChildDetails(event.target.value)}
                        />
                      </label>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
                <motion.label variants={rsvpField(reduce)} className="block">
                  <span className={labelClass}>{text.guestCount}</span>
                  <input
                    className={`${inputClass} tabular-nums`}
                    name="guests"
                    readOnly
                    value={guestTotal}
                    aria-live="polite"
                  />
                </motion.label>
                <motion.label variants={rsvpField(reduce)} className="block">
                  <span className={labelClass}>{text.diet}</span>
                  <input className={inputClass} name="diet" placeholder={text.dietHint} />
                </motion.label>
                <motion.label variants={rsvpField(reduce)} className="block">
                  <span className={labelClass}>{text.wishes}</span>
                  <textarea className={`${inputClass} min-h-28 resize-y`} name="wishes" />
                </motion.label>
                <motion.button
                  variants={rsvpField(reduce)}
                  type="submit"
                  disabled={sending}
                  whileHover={sending ? undefined : { scale: 1.03 }}
                  whileTap={sending ? undefined : { scale: 0.97 }}
                  className={`frost-button gold-shimmer w-full disabled:opacity-60 ${language === "my" ? "is-my" : language === "ja" ? "is-ja" : ""}`}
                >
                  {text.send}
                </motion.button>
              </motion.form>
            )}
            <motion.p
              variants={rsvpField(reduce)}
              className={`mt-6 whitespace-pre-line text-center text-[12px] leading-relaxed text-[#3d5568] ${script}`}
            >
              {text.arrivalNote}
            </motion.p>
            <motion.p
              variants={rsvpField(reduce)}
              className="mt-14 text-center font-cinzel text-xs tracking-[0.14em] text-[#8a9aaa]"
            >
              Designed by {weddingConfig.brand.designer}
            </motion.p>
          </motion.div>
        </motion.section>
      </motion.div>
    </article>
  );
}
