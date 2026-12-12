/**
 * Client-specific wedding invitation config for Frozen Dream.
 * Swap these fields when reusing the template for a new couple.
 */

const ASSET_ROOT = "/frozen-dream";

export const weddingConfig = {
  brand: {
    templateName: "Frozen Dream",
    designer: "Yuika-jp-digital invitation",
    metadataTitle: "Ko & Chit — Frozen Dream | YUIKA-JP",
    metadataDescription:
      "A winter palace wedding invitation for Ko & Chit — March 21, 2027 in Tokyo. Crafted by YUIKA-JP.",
  },

  couple: {
    groom: { en: "KO", my: "ကို", ja: "KO", formalMy: "မောင်ကို" },
    bride: { en: "CHIT", my: "ချစ်", ja: "CHIT", formalMy: "မချစ်" },
    display: {
      en: "KO & CHIT",
      my: "ကို & ချစ်",
      ja: "KO & CHIT",
      hero: "Ko & Chit",
    },
  },

  event: {
    weddingAt: "2027-03-21T17:30:00+09:00",
    rsvpDeadlineAt: "2027-03-07T23:59:59+09:00",
    arrivalTime: "5:30 PM",
    dateLine: {
      en: "21 MAR 2027",
      my: "၂၀၂၇ ခုနှစ်၊ မတ်လ ၂၁ ရက်",
      ja: "2027年3月21日",
    },
    heroDateLine: {
      en: "March 21, 2027 • Tokyo",
      my: "၂၀၂၇ ခုနှစ်၊ မတ်လ ၂၁ ရက် • တိုကျို",
      ja: "2027年3月21日 • 東京",
    },
    heroDate: {
      mm: { date: "၂၀၂၇ ခုနှစ်၊ မတ်လ ၂၁ ရက်", place: "တိုကျို" },
      ja: { date: "2027年3月21日", place: "東京" },
      en: { date: "March 21, 2027", place: "Tokyo" },
    },
    placeLine: {
      en: "Tokyo",
      my: "တိုကျို",
      ja: "東京",
    },
    rsvpDeadlineCopy: {
      en: "Kindly submit your response by March 7, 2027",
      my: "၂၀၂၇ ခုနှစ်၊ မတ်လ ၇ ရက်နေ့ နောက်ဆုံးထား၍ ဖြည့်သွင်းပေးပါရန်",
      ja: "誠に勝手ながら 2027年3月7日 までにご返信をお願いいたします",
    },
  },

  venue: {
    name: "NEEDS青山 by T&G WEDDING",
    addressJa: "〒107-0062 東京都港区南青山４丁目９−２６",
    addressEn: "Minami-Aoyama 4-9-26, Minato-ku, Tokyo 107-0062",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=NEEDS%E9%9D%92%E5%B1%B1+by+T%26G+WEDDING+%E6%9D%B1%E4%BA%AC%E9%83%BD%E6%B8%AF%E5%8C%BA%E5%8D%97%E9%9D%92%E5%B1%B14%E4%B8%81%E7%9B%AE9-26",
  },

  families: {
    groomParents: {
      en: "U --- & Daw --- (Dala Township, Yangon)",
      my: "ရန်ကုန်တိုင်းဒေသကြီး၊ ဒလမြို့နယ်နေ\nဦး--- နှင့် ဒေါ် ---",
    },
    brideParents: {
      en: "U --- & Daw --- (Thanlyin Township, Yangon)",
      my: "ရန်ကုန်တိုင်းဒေသကြီး၊ သန်လျင်မြို့နယ်နေ\nဦး--- နှင့် ဒေါ် ---",
    },
  },

  rsvp: {
    googleSheetWebhookUrl:
      "https://script.google.com/macros/s/AKfycbxO6V9HvE70qLEHNgVs8SlESMh-hBw042Y2hrgJFUCtFTJiZ7nv5eqRl7esjnTmazjcnQ/exec",
    localStorageKey: "yuika_frozen_dream_rsvp_v1",
  },

  assets: {
    /** Single slowed Intro_2 clip — closed box → open + waltz (no Intro_1 join). */
    introFinal: `${ASSET_ROOT}/Intro_final.mp4`,
    music: `${ASSET_ROOT}/dancing-prince.mp3`,
    hero: `${ASSET_ROOT}/Intro.PNG`,
    introPortrait: `${ASSET_ROOT}/1.png`,
    invitation: `${ASSET_ROOT}/Invitation.png`,
    venue: `${ASSET_ROOT}/Venue.png`,
    countdown: `${ASSET_ROOT}/Countdown.PNG`,
    rsvp: `${ASSET_ROOT}/New_RSVP.PNG`,
  },

  /** Circular portrait overlay sitting inside the hero floral wreath. */
  heroPortrait: {
    top: "27.5%",
    left: "50%",
    size: "19.5%",
    objectPosition: "50% 32%",
  },

  /** Single-line date in the open icy sky above the floral wreath. */
  heroDatePlacement: {
    top: "10.5%",
  },

  /** Dead-center left % for each countdown frame (DD / HH / MM / SS). */
  countdownCenters: ["17.5%", "39.2%", "60.8%", "84.5%"] as const,

  /** Vertical center of the hanging winter frames. */
  countdownTop: "48%",

  showPhotoGallery: true,
  photoGalleryFrames: [
    `${ASSET_ROOT}/gallery/01.png`,
    `${ASSET_ROOT}/gallery/02.png`,
    `${ASSET_ROOT}/gallery/03.png`,
    `${ASSET_ROOT}/gallery/04.png`,
    `${ASSET_ROOT}/gallery/05.jpeg`,
    `${ASSET_ROOT}/gallery/06.jpeg`,
  ] as string[],

  opening: {
    /** Soft failsafe if Intro_final never finishes (ms). */
    failsafeMs: 12000,
    /** Intro → Hero dissolve duration (ms). */
    crossfadeMs: 1200,
    /** Begin Hero dissolve this many ms before Intro_final ends. */
    crossfadeLeadMs: 1200,
    /** Fade opening copy out after tap (ms). */
    textFadeMs: 300,
    tapLabel: "Tap to Open",
    inviteLine: "YOU ARE INVITED",
    /** Header block sits in icy-blue space just above the round music box. */
    headerTop: "31.5%",
  },

  palette: [
    { id: "ice", hex: "#E8F2F8", en: "Ice", my: "ရေခဲ", ja: "アイス" },
    { id: "silver", hex: "#B8C9D9", en: "Silver", my: "ငွေ", ja: "シルバー" },
    { id: "champagne", hex: "#C9B48A", en: "Champagne", my: "ရွှေဖျော့", ja: "シャンパン" },
    { id: "frost", hex: "#F4F8FB", en: "Frost", my: "နှင်း", ja: "フロスト" },
  ] as const,
} as const;

export const FORMAL_MY = `${weddingConfig.families.groomParents.my}
တို့၏သား
${weddingConfig.couple.groom.formalMy}
နှင့်
${weddingConfig.families.brideParents.my}
တို့၏သမီး
${weddingConfig.couple.bride.formalMy}
တို့၏
မင်္ဂလာပွဲသို့ ကြွရောက်
ချီးမြှင့်ပေးပါရန်
ခင်မင်ရင်းနှီးစွာ
ဖိတ်ကြားအပ်ပါသည်။`;

export const FORMAL_JA = `謹啓

皆様におかれましては
ますますご清祥のことと
お慶び申し上げます

このたび 私たちは
結婚することになりました
つきましては 日頃お世話になっております皆様に
感謝を込めて ささやかな小宴を
催したく存じます

ご多用中 誠に恐縮ではございますが
ぜひご出席をいただきたく
ご案内申し上げます

謹白
${weddingConfig.couple.display.ja}`;

export const FORMAL_EN = `Together with their families,
${weddingConfig.families.groomParents.en}
and
${weddingConfig.families.brideParents.en}
cordially request the honor of your presence
at the wedding celebration of
${weddingConfig.couple.display.en}`;

export type WeddingConfig = typeof weddingConfig;
