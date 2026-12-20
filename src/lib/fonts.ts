import { Poppins } from "next/font/google";

/**
 * The only typeface in the product: panel, workspace, auth, public documents
 * and marketing site. `variable` exposes `--font-sans`, which Tailwind picks
 * up via tailwind.config.ts.
 */
export const appFont = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-sans",
  display: "swap",
});
