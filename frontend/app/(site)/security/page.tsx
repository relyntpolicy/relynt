import { SecurityPage } from "@/components/sections/SecurityPage";

export const metadata = {
  title: "Security — Relynt",
  description:
    "How Relynt protects your data, agents, and infrastructure. Learn about our security architecture, compliance posture, and trust principles.",
};

export default function Security() {
  return (
    <main className="relative">
      <SecurityPage />
    </main>
  );
}
