"use client";

import { Navbar } from "@/components/site/Navbar";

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
