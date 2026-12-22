"use client";

import { Navbar } from "@/components/site/Navbar";
import { landingFontVariables } from "./landing-fonts";
import "./marketing-effects.css";
import "./landing.css";

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={`s-root relative min-h-screen bg-background ${landingFontVariables}`}>
      <Navbar />
      {children}
    </div>
  );
}
