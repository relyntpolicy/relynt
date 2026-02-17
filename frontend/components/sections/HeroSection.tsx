"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Shield, CheckCircle2, AlertTriangle } from "lucide-react";
import { AsciiWave } from "@/components/landing/ascii-wave";

const flowCards = [
  { value: "Agent request", label: "Policy evaluation before every write.", company: "IDENTITY" },
  { value: "Slack approval", label: "Human review for high-risk actions.", company: "APPROVAL" },
  { value: "Signed receipt", label: "Tamper-evident proof of every decision.", company: "AUDIT" },
  { value: "Zero trust", label: "Default deny. Explicit allow only.", company: "SECURITY" },
];

export function HeroSection() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  return (
    <section className="relative min-h-screen flex flex-col justify-center overflow-hidden pt-20">
      {/* Subtle grid */}
      <div className="absolute inset-0 grid-pattern opacity-50" />

      {/* ASCII Wave full width and height */}
      <div className="absolute inset-0 opacity-30 pointer-events-none overflow-hidden">
        <AsciiWave className="w-full h-full" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 py-12 lg:py-24">
        {/* Headline */}
        <div className="text-center max-w-5xl mx-auto mb-10">
          <h1
            className={`font-heading text-5xl md:text-7xl font-semibold tracking-tight leading-[0.95] mb-8 transition-all duration-700 delay-100 lg:text-7xl ${
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            <span className="text-balance">Govern every AI</span>
            <br />
            <span className="text-balance">agent </span>
            <span className="text-primary">write action.</span>
          </h1>

          <p
            className={`text-lg text-muted-foreground max-w-xl mx-auto leading-relaxed transition-all duration-700 delay-200 ${
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            Policy gateway for AI agent write actions. Control writes into CRM
            and ticketing systems, with human approvals and audit-ready signed
            receipts.
          </p>
        </div>

        {/* CTAs */}
        <div
          className={`flex flex-col sm:flex-row items-center justify-center gap-3 mb-20 transition-all duration-700 delay-300 ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          }`}
        >
          <Link
            href="/request-access"
            className="inline-flex items-center gap-2 bg-foreground hover:bg-foreground/90 text-background px-6 h-11 text-sm font-medium rounded-lg group transition-colors"
          >
            Request access
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <Link
            href="/#features"
            className="inline-flex items-center gap-2 h-11 px-6 text-sm font-medium border border-border hover:bg-secondary/50 bg-transparent rounded-lg transition-colors"
          >
            Explore the product
          </Link>
        </div>

        {/* Stats */}
        <div
          className={`grid grid-cols-2 lg:grid-cols-4 gap-px bg-border rounded-xl overflow-hidden card-shadow transition-all duration-700 delay-[400ms] ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          }`}
        >
          {flowCards.map((stat) => (
            <div key={stat.company} className="p-6 lg:p-8 flex justify-between min-h-[140px] bg-background lg:py-8 flex-col">
              <div>
                <span className="text-xl lg:text-2xl font-semibold">{stat.value}</span>
                <span className="text-muted-foreground text-sm lg:text-base"> {stat.label}</span>
              </div>
              <div className="font-mono text-xs text-muted-foreground/60 tracking-widest mt-4">
                {stat.company}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
