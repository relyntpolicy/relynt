import { RequestAccessSection } from "@/components/sections/RequestAccessSection";

export const metadata = {
  title: "Request access — Relynt",
  description:
    "Get early access to Relynt. Authorization and approvals for AI agent write actions.",
};

export default function RequestAccessPage() {
  return (
    <main className="relative">
      <RequestAccessSection />
    </main>
  );
}
