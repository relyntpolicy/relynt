/**
 * Body HTML for "Passing enterprise security reviews with agents".
 * Used by the fourth blog post (passing-enterprise-security-reviews-with-agents slug).
 */
export const PASSING_ENTERPRISE_SECURITY_REVIEWS_WITH_AGENTS_BODY = `
<p>Enterprise buyers like the promise of AI agents. What they do not like is ungoverned software that can write into production systems.</p>
<p>If your agent can create tickets, update CRM records, change configs, or call internal APIs, you will eventually face a security review that asks a simple question:</p>
<p><strong>"How do you control and prove what this agent is allowed to do?"</strong></p>
<p>This post is a practical checklist for passing that review without watering your product down into "read-only."</p>

<hr class="my-8 border-neutral-200" />

<h2 id="core-objection" class="mt-10 text-xl font-semibold text-neutral-900">The core objection enterprises have to agents</h2>
<p>Enterprises are not rejecting "AI." They are rejecting three specific risks:</p>
<ol class="list-decimal list-inside my-4 space-y-2">
  <li>Unknown actor: who is actually performing the write?</li>
  <li>Unbounded behavior: what stops the agent from doing the wrong thing?</li>
  <li>Weak evidence: how do we investigate and prove what happened later?</li>
</ol>
<p>If you can answer those three, most reviews become straightforward.</p>

<hr class="my-8 border-neutral-200" />

<h2 id="identity" class="mt-10 text-xl font-semibold text-neutral-900">1) Treat the agent as a first-class identity</h2>
<p>Most early agent products fail security reviews because they behave like a shared bot with a single API key.</p>
<p>Security teams want:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>a distinct identity for the agent (not a shared human account)</li>
  <li>the ability to revoke and rotate credentials</li>
  <li>clear ownership (who is responsible for this agent)</li>
</ul>
<p>What to be ready to show:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>"This is the agent identity model"</li>
  <li>"This is how we authenticate agent instances"</li>
  <li>"This is how we revoke access immediately"</li>
</ul>
<p>If you cannot answer "which agent instance did this," you will be pushed into overly restrictive permissions.</p>

<hr class="my-8 border-neutral-200" />

<h2 id="least-privilege" class="mt-10 text-xl font-semibold text-neutral-900">2) Start with least privilege that is meaningful</h2>
<p>Enterprises do not want "it has access to Salesforce." They want "it can update these fields on these records under these conditions."</p>
<p>Your most convincing security story is policy at the level of:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>action type</li>
  <li>resource scope</li>
  <li>field and threshold constraints</li>
  <li>environment boundaries (staging vs prod)</li>
</ul>
<p>What to show:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>a clear list of actions your agent can perform</li>
  <li>what it cannot do</li>
  <li>how scoping works (per customer, per project, per resource)</li>
</ul>
<p>A strong answer sounds like:</p>
<p class="font-medium">"Our agent can do X on Y, but cannot do Z, and here's the enforcement point."</p>

<hr class="my-8 border-neutral-200" />

<h2 id="approval-story" class="mt-10 text-xl font-semibold text-neutral-900">3) Have an approval story for high-risk actions</h2>
<p>Security reviewers will ask:</p>
<p class="font-medium">"What stops the agent from closing incidents, changing permissions, or moving money?"</p>
<p>Even if you do not do those exact actions, the pattern matters.</p>
<p>A pragmatic approach:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>low-risk actions: auto-allowed within strict limits</li>
  <li>high-risk actions: require explicit human approval</li>
  <li>prohibited actions: denied</li>
</ul>
<p>What to show:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>where approvals are required</li>
  <li>who can approve</li>
  <li>what the approver sees (clear, contextual prompt)</li>
  <li>how approvals are recorded</li>
</ul>
<p>If you do not have approvals, enterprise teams will require you to restrict your agent to "suggestions only," which reduces product value.</p>

<hr class="my-8 border-neutral-200" />

<h2 id="audit-trail" class="mt-10 text-xl font-semibold text-neutral-900">4) Create an audit trail that is actually usable</h2>
<p>Many products say "we log everything." Enterprises hear:</p>
<p class="font-medium">"We will not be able to investigate incidents."</p>
<p>Your audit story should answer:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>who acted</li>
  <li>what was attempted</li>
  <li>what policy allowed or blocked it</li>
  <li>whether a human approved it</li>
  <li>whether the write succeeded or failed</li>
</ul>
<p>What to show:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>a "receipt" or "action history" view</li>
  <li>export or integration path (even if it is basic in v0)</li>
  <li>retention policy and access controls for logs</li>
</ul>
<p>The quality bar is not "logs exist." It is "security can reconstruct what happened quickly."</p>

<hr class="my-8 border-neutral-200" />

<h2 id="data-flows" class="mt-10 text-xl font-semibold text-neutral-900">5) Be clear about where data flows and where it is stored</h2>
<p>This is where most reviews stall.</p>
<p>Be ready to answer:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>Does customer data leave their environment?</li>
  <li>Do prompts or tool payloads get stored?</li>
  <li>What is retained, for how long, and why?</li>
  <li>Can sensitive fields be excluded?</li>
</ul>
<p>Strong posture:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>minimize what you store</li>
  <li>provide redaction and retention controls</li>
  <li>keep secrets out of logs by design</li>
</ul>
<p>Even if you are early, a clear written data-handling policy goes a long way.</p>

<hr class="my-8 border-neutral-200" />

<h2 id="secrets" class="mt-10 text-xl font-semibold text-neutral-900">6) Secrets and tool credentials must be handled centrally</h2>
<p>Enterprises will ask:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>"Where are tool credentials stored?"</li>
  <li>"How do you rotate them?"</li>
  <li>"Can you restrict them to least privilege?"</li>
</ul>
<p>If your agent runs with a broad customer API key, you will lose trust.</p>
<p>What to show:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>a credential management approach (vault, KMS, managed secrets)</li>
  <li>rotation story</li>
  <li>environment separation (dev/staging/prod)</li>
</ul>

<hr class="my-8 border-neutral-200" />

<h2 id="isolation" class="mt-10 text-xl font-semibold text-neutral-900">7) Show you understand isolation boundaries</h2>
<p>Even in v0, you need a coherent story for:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>per-tenant separation</li>
  <li>production vs staging separation</li>
  <li>internal admin access controls</li>
  <li>incident response procedures</li>
</ul>
<p>You do not need perfect enterprise-grade implementation on day one, but you do need clarity on the boundary model.</p>

<hr class="my-8 border-neutral-200" />

<h2 id="deployment" class="mt-10 text-xl font-semibold text-neutral-900">8) Provide a deployment model that fits enterprise reality</h2>
<p>Many enterprises prefer:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>private networking (VPC / private link)</li>
  <li>restricted ingress</li>
  <li>customer-controlled egress</li>
  <li>region control</li>
</ul>
<p>If you cannot offer that in v0, do not pretend you can. Instead:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>explain what you support now</li>
  <li>explain what is on the roadmap</li>
  <li>explain what mitigations exist today</li>
</ul>
<p>A clean, honest deployment story beats vague enterprise promises.</p>

<hr class="my-8 border-neutral-200" />

<h2 id="review-package" class="mt-10 text-xl font-semibold text-neutral-900">9) Make your security review package easy to consume</h2>
<p>You will win reviews faster if you proactively provide:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>architecture diagram (agent → control plane → tools)</li>
  <li>threat model summary</li>
  <li>data handling and retention summary</li>
  <li>access control model</li>
  <li>audit/receipt examples</li>
  <li>approvals behavior summary</li>
  <li>incident response contact and SLAs (even if lightweight)</li>
</ul>
<p>The goal is to reduce the reviewer's workload.</p>

<hr class="my-8 border-neutral-200" />

<h2 id="checklist" class="mt-10 text-xl font-semibold text-neutral-900">A simple enterprise review checklist (copy/paste)</h2>
<p>If you want a concrete "are we ready" checklist:</p>

<p><strong>Identity and access</strong></p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>agents have distinct identities</li>
  <li>credentials are revocable and rotatable</li>
  <li>ownership is defined</li>
</ul>

<p><strong>Least privilege and control</strong></p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>actions are scoped (not tool-wide)</li>
  <li>high-risk actions require approval</li>
  <li>prohibited actions are blocked</li>
</ul>

<p><strong>Audit and evidence</strong></p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>every action is recorded</li>
  <li>approvals are attributable</li>
  <li>investigation is fast and reliable</li>
</ul>

<p><strong>Data handling</strong></p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>data collection is minimized</li>
  <li>sensitive fields can be excluded</li>
  <li>retention is defined</li>
</ul>

<p><strong>Secrets and deployments</strong></p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>secrets are centrally managed</li>
  <li>environments are separated</li>
  <li>networking boundaries are clear</li>
</ul>
<p>If you can answer these confidently, you will pass most security reviews.</p>

<hr class="my-8 border-neutral-200" />

<h2 id="relynt" class="mt-10 text-xl font-semibold text-neutral-900">How Relynt helps</h2>
<p>Relynt exists because most agent products try to bolt these controls on later.</p>
<p>A purpose-built authorization layer for agent actions gives you:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>agent identity and traceability</li>
  <li>least privilege at the action level</li>
  <li>approvals for high-risk writes</li>
  <li>signed receipts as audit evidence</li>
</ul>
<p>That is the difference between "an agent that can do things" and "an agent that an enterprise will let into production."</p>

<hr class="my-8 border-neutral-200" />

<h2 id="takeaway" class="mt-10 text-xl font-semibold text-neutral-900">The takeaway</h2>
<p>Enterprise security reviews are not anti-agent. They are pro-control.</p>
<p>If you build agents with:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>clear identity</li>
  <li>meaningful least privilege</li>
  <li>approval gates for high risk actions</li>
  <li>audit-ready evidence</li>
  <li>sane data handling</li>
</ul>
<p>…you can ship automation that enterprises will actually adopt.</p>
`.trim();
