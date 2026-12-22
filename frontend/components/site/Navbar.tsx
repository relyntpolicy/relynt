"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { LandingNav } from "@/components/landing/LandingNav";
import { navLinks } from "./nav-links";

export function Navbar() {
  const pathname = usePathname();
  const restyled = pathname === "/" || pathname.startsWith("/blog");
  return restyled ? <LandingNav /> : <SiteNavbar />;
}

function SiteNavbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        isScrolled || isMobileMenuOpen
          ? "glass-nav"
          : "bg-transparent"
      }`}
    >
      <nav className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3">
            <Image
              src="/images/logo-full-white.svg"
              alt="Relynt"
              width={400}
              height={112}
              className="block h-11 w-auto object-contain"
              priority
            />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const cls = "px-4 py-2 text-sm text-muted-foreground hover:text-foreground transition-all duration-200 rounded-lg hover:bg-white/[0.04] hover:backdrop-blur-sm";
              return link.external ? (
                <a
                  key={link.name}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cls}
                >
                  {link.name}
                </a>
              ) : (
                <Link
                  key={link.name}
                  href={link.href}
                  className={cls}
                >
                  {link.name}
                </Link>
              );
            })}
          </div>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              href="/login"
              className="px-4 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Sign in
            </Link>
            <Link
              href="/request-access"
              className="glass-button px-4 py-2 text-sm font-medium rounded-lg text-foreground hover:text-foreground transition-all duration-300"
              style={{
                background: "oklch(0.95 0.005 50 / 0.9)",
                color: "oklch(0.09 0.008 50)",
              }}
            >
              Request access
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-secondary/50 transition-colors"
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        <div
          className={`md:hidden overflow-hidden transition-all duration-300 ${
            isMobileMenuOpen ? "max-h-[500px] pb-6" : "max-h-0"
          }`}
        >
          <div className="glass-surface flex flex-col gap-2 pt-4 rounded-xl mt-2 p-3">
            {navLinks.map((link) => {
              const cls = "px-4 py-3 text-muted-foreground hover:text-foreground hover:bg-white/[0.04] rounded-lg transition-all duration-200";
              return link.external ? (
                <a
                  key={link.name}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={cls}
                >
                  {link.name}
                </a>
              ) : (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={cls}
                >
                  {link.name}
                </Link>
              );
            })}
            <div className="glass-divider my-2" />
            <div className="flex flex-col gap-2">
              <Link
                href="/login"
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-4 py-3 text-muted-foreground hover:text-foreground transition-colors"
              >
                Sign in
              </Link>
              <Link
                href="/request-access"
                onClick={() => setIsMobileMenuOpen(false)}
                className="glass-button px-4 py-3 text-sm font-medium rounded-lg text-center"
                style={{
                  background: "oklch(0.95 0.005 50 / 0.9)",
                  color: "oklch(0.09 0.008 50)",
                }}
              >
                Request access
              </Link>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
