import {
  IBM_Plex_Mono,
  IBM_Plex_Sans,
  Newsreader,
  Plus_Jakarta_Sans,
} from "next/font/google";

/**
 * Auth pages. `variable` exposes `--font-sans`, which Tailwind
 * picks up via tailwind.config.ts.
 */
export const appFont = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  style: ["normal", "italic"],
  variable: "--font-sans",
  display: "swap",
});

/**
 * Panel, workspace and marketing site. Applied under `.app-ui` and
 * `.marketing` (see styles.css), which swap `--font-sans` for this face so
 * `font-sans` utilities follow along.
 */
export const uiFont = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ui",
  display: "swap",
});

/** Figures, document numbers and dates in the panel. */
export const monoFont = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

/** Marketing headlines (h1/h2 under `.marketing`, see styles.css). */
export const displayFont = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-display",
  display: "swap",
});
