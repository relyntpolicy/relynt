import type { Metadata } from "next";
import { Space_Grotesk, Playfair_Display, Rubik_Gemstones, IBM_Plex_Serif } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair-display",
  display: "swap",
});

const rubikGemstones = Rubik_Gemstones({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-rubik-gemstones",
  display: "swap",
});

const ibmPlexSerif = IBM_Plex_Serif({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Relynt — Authorization & approvals for AI agent actions",
  description:
    "Gateway for AI agent write actions: policy, approvals, and signed receipts.",
  icons: {
    icon: "/images/logo-favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${playfairDisplay.variable} ${rubikGemstones.variable} ${ibmPlexSerif.variable}`}>
      <body className="min-h-screen bg-neutral-950 font-sans text-neutral-100 antialiased">
        {children}
      </body>
    </html>
  );
}
