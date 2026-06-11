import type { Metadata } from "next";
import { Cinzel, Cinzel_Decorative, EB_Garamond, IM_Fell_English } from "next/font/google";
import "./globals.css";
import { SmoothScroll } from "@/components/smooth-scroll";
import { Preloader } from "@/components/preloader";
import { TimelineNav } from "@/components/timeline-nav";
import { CustomCursor } from "@/components/custom-cursor";
import { GrainGrade } from "@/components/grain-grade";
import { SoundToggle } from "@/components/sound-toggle";

const cinzel = Cinzel({
  variable: "--font-cinzel",
  subsets: ["latin"],
  weight: ["400", "500", "700", "900"],
});

const garamond = EB_Garamond({
  variable: "--font-garamond",
  subsets: ["latin"],
});

const cinzelDecorative = Cinzel_Decorative({
  variable: "--font-cinzel-decorative",
  subsets: ["latin"],
  weight: ["400", "700", "900"],
});

const fell = IM_Fell_English({
  variable: "--font-fell",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "WESTEROS // A Song of Ice and Fire",
  description:
    "Winter is coming. An interactive Game of Thrones motion experience — the great houses, the Iron Throne, and the war for the Seven Kingdoms.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${cinzel.variable} ${cinzelDecorative.variable} ${garamond.variable} ${fell.variable} antialiased`}
    >
      <body className="vignette">
        <Preloader />
        <GrainGrade />
        <CustomCursor />
        <TimelineNav />
        <SmoothScroll>{children}</SmoothScroll>
        <SoundToggle />
      </body>
    </html>
  );
}
