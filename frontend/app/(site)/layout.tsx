import { Navbar } from "@/components/site/Navbar";

/**
 * Site layout: marketing pages with global background (subtle gradient).
 */
export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen">
      {/* Subtle gradient background */}
      <div
        className="fixed inset-0 -z-10 bg-neutral-950"
        aria-hidden
      />
      <div
        className="fixed inset-0 -z-10 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,var(--color-neutral-800),transparent)]"
        aria-hidden
      />
      <Navbar />
      {children}
    </div>
  );
}
