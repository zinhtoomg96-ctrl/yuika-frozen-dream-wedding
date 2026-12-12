import type { Metadata } from "next";
import {
  Alex_Brush,
  Cinzel,
  Cormorant_Garamond,
  Noto_Sans_Myanmar,
  Noto_Serif_JP,
  Padauk,
} from "next/font/google";
import { weddingConfig } from "@/config/weddingConfig";
import "./globals.css";

const garamond = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-garamond-family",
});

const cormorantInvite = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant-invite",
});

const cinzel = Cinzel({
  subsets: ["latin"],
  variable: "--font-cinzel-family",
});

const alexBrush = Alex_Brush({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-script-family",
});

const padauk = Padauk({
  subsets: ["latin", "myanmar"],
  weight: ["400", "700"],
  variable: "--font-padauk-family",
});

const notoMyanmar = Noto_Sans_Myanmar({
  subsets: ["myanmar"],
  weight: ["400", "500", "700"],
  variable: "--font-noto-myanmar-family",
  display: "swap",
});

const mincho = Noto_Serif_JP({
  weight: ["400", "600"],
  variable: "--font-mincho-family",
  preload: false,
});

export const metadata: Metadata = {
  title: weddingConfig.brand.metadataTitle,
  description: weddingConfig.brand.metadataDescription,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="my"
      className={`${garamond.variable} ${cormorantInvite.variable} ${cinzel.variable} ${alexBrush.variable} ${notoMyanmar.variable} ${padauk.variable} ${mincho.variable} h-full antialiased`}
    >
      <body className="min-h-full">{children}</body>
    </html>
  );
}
