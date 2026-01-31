import { RequestAccessSection } from "@/components/sections/RequestAccessSection";

export const metadata = {
  title: "Request access — Relynt",
  description:
    "Get early access to Relynt. Authorization and approvals for AI agent write actions.",
};

export default function RequestAccessPage() {
  return (
    <>
      {/* Full-page white background (behind header and content) */}
      <div className="fixed inset-0 bg-white z-0" aria-hidden />
      <main className="relative z-10">
        <RequestAccessSection />
      </main>
    </>
  );
}
