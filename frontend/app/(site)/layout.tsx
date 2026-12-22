"use client";

import { LandingNav } from "@/components/landing/LandingNav";
import { Motion } from "@/components/landing/Motion";
import { landingFontVariables } from "./landing-fonts";
import "./landing.css";

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={`s-root relative min-h-screen bg-background ${landingFontVariables}`}>
      <Motion />
      <LandingNav />
      {children}
    </div>
  );
}
