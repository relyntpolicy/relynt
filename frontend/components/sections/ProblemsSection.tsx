import { Row } from "@/components/landing/Frame";

const problems = [
  {
    title: "Unchecked Agent Actions",
    description:
      "AI agents execute write operations directly against production systems. No policy evaluation. No human oversight. No audit trail.",
    stat: { value: "88%", label: "of AI incidents from uncontrolled writes" },
  },
  {
    title: "Invisible Risk Exposure",
    description:
      "High-value transactions, sensitive data modifications, and irreversible actions happen without visibility into what agents are doing.",
    stat: { value: "3.2x", label: "risk increase without write controls" },
  },
  {
    title: "Compliance Blind Spots",
    description:
      "When regulators ask for proof of authorization and decision lineage, there's no cryptographic evidence to provide.",
    stat: { value: "67%", label: "of orgs fail agent audit readiness" },
  },
];

export function ProblemsSection() {
  return (
    <Row n="05" dark id="features" className="s-pad py-20 lg:py-32">
      <p className="s-chip">The problem</p>
      <h2 className="s-h2 mt-6 max-w-4xl">
        <span>AI agents are powerful.</span>
        <br />
        <span className="text-faint">
          But power without governance is liability.
        </span>
      </h2>
      <p className="s-lede mt-6 max-w-xl">
        Without a gateway, agents write directly to production systems. No
        policy. No approval. No receipt. No proof.
      </p>

      <div data-reveal="block" className="mt-10 grid border border-rule md:grid-cols-3 lg:mt-12">
        {problems.map((problem, index) => (
          <article
            key={problem.title}
            className={`flex flex-col p-6 lg:p-8 ${
              index > 0 ? "border-t border-rule md:border-l md:border-t-0" : ""
            }`}
          >
            <div className="flex items-center gap-5">
              <span data-count className="s-pixel flex h-[4.875rem] shrink-0 items-center bg-coal px-5 text-[2.75rem] leading-none tracking-[-0.02em] lg:text-[3.25rem]">
                {problem.stat.value}
              </span>
              <span className="max-w-[11rem] text-sm leading-normal text-faint">
                {problem.stat.label}
              </span>
            </div>
            <h3 className="s-h3 mt-10">{problem.title}</h3>
            <p className="mt-3 leading-relaxed text-faint">
              {problem.description}
            </p>
          </article>
        ))}
      </div>
    </Row>
  );
}
