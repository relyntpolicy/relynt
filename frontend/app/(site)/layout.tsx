"use client";

import { Navbar } from "@/components/site/Navbar";
import "./marketing-effects.css";

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen bg-background">
      <Navbar />
      {children}
    </div>
  );
}
