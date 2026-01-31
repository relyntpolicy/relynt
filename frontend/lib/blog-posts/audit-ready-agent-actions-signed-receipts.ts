/**
 * Body HTML for "Audit-ready agent actions: signed receipts explained".
 * Used by the second blog post (signed-receipts-audit-trail slug).
 */
export const AUDIT_READY_AGENT_ACTIONS_SIGNED_RECEIPTS_BODY = `
<p>If your AI agents can write into real systems (CRM, ticketing, code, internal APIs), the hard part is not getting them to work. The hard part is making those writes safe, reviewable, and provable.</p>
<p>Most teams start with "we have logs." Then the first security review or incident happens and the real questions show up:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>Which agent performed this action?</li>
  <li>What exactly was it allowed to do at that moment?</li>
  <li>Was this auto-approved or did a human approve it?</li>
  <li>Can we prove this change really came from our agent system?</li>
</ul>
<p>Signed action receipts are the simplest primitive that turns "agent writes happened" into audit-ready evidence.</p>

<hr class="my-8 border-neutral-200" />

<h2 id="what-is" class="mt-10 text-xl font-semibold text-neutral-900">What a signed receipt is</h2>
<p>A signed receipt is a tamper-evident record of an agent action attempt. It captures the essentials of:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>who made the request (the agent identity)</li>
  <li>what was attempted (the action and the target)</li>
  <li>why it was allowed or blocked (the policy outcome)</li>
  <li>whether a human approved it (when required)</li>
  <li>what happened when it executed (success or failure)</li>
</ul>
<p>It is "signed" so you can detect if the record has been altered later. Think of it like a notarized transaction record, but for agent writes.</p>

<hr class="my-8 border-neutral-200" />

<h2 id="why-logs" class="mt-10 text-xl font-semibold text-neutral-900">Why ordinary logs aren't enough</h2>
<p>Tool logs are useful, but for agent systems they often fall short:</p>

<h3 class="mt-6 text-lg font-semibold text-neutral-900">Logs are fragmented</h3>
<p>An agent run can touch several tools. Each tool logs differently, and those logs rarely capture the full story of why an action was allowed.</p>

<h3 class="mt-6 text-lg font-semibold text-neutral-900">Logs don't include policy and approvals</h3>
<p>Security teams want evidence that you applied controls, not just that a call occurred. They want to see the governing policy outcome and any human approval tied to the action.</p>

<h3 class="mt-6 text-lg font-semibold text-neutral-900">Logs aren't designed to be tamper-evident proof</h3>
<p>Even if logs exist, it can be hard to prove later that nothing was modified, deleted, or forged across the chain of systems involved.</p>
<p>Receipts address these gaps by making the authorization layer the single place where actions are evaluated, executed (or blocked), and recorded consistently.</p>

<hr class="my-8 border-neutral-200" />

<h2 id="what-include" class="mt-10 text-xl font-semibold text-neutral-900">What an audit-ready receipt should include</h2>
<p>You do not need a complicated format. A useful receipt generally includes:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li><strong>Agent identity</strong> — Which agent (and ideally which run/instance) made the request</li>
  <li><strong>Action summary</strong> — What the agent tried to do and what it was trying to change</li>
  <li><strong>Policy outcome</strong> — Allowed, denied, or "needs approval," plus a short explanation</li>
  <li><strong>Approval evidence (if needed)</strong> — Who approved or denied, and when</li>
  <li><strong>Execution outcome</strong> — Whether the write succeeded, failed, or never ran</li>
  <li><strong>Integrity proof</strong> — A tamper-evident marker (the signature) that lets you verify the receipt hasn't changed</li>
</ul>
<p>This is enough for incident response, audits, and internal reviews, without forcing you to store sensitive payloads.</p>

<hr class="my-8 border-neutral-200" />

<h2 id="relynt" class="mt-10 text-xl font-semibold text-neutral-900">How receipts fit into Relynt</h2>
<p>Relynt sits between agents and your tools. Instead of agents writing directly, they go through Relynt, which:</p>
<ol class="list-decimal list-inside my-4 space-y-2">
  <li>evaluates the action against policy</li>
  <li>requests human approval for higher-risk actions</li>
  <li>forwards allowed actions to the underlying tool</li>
  <li>emits a signed receipt for every decision</li>
</ol>
<p>That means you get a consistent, exportable record for every attempted write—across every tool.</p>

<hr class="my-8 border-neutral-200" />

<h2 id="operationally" class="mt-10 text-xl font-semibold text-neutral-900">Why this matters operationally</h2>
<p>Receipts change the posture from "we hope the agent behaved" to "we can prove what happened."</p>
<p>They help teams:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>roll out agents into production with confidence</li>
  <li>pass enterprise security reviews faster</li>
  <li>investigate incidents without guesswork</li>
  <li>demonstrate control to auditors and customers</li>
</ul>

<hr class="my-8 border-neutral-200" />

<h2 id="takeaway" class="mt-10 text-xl font-semibold text-neutral-900">The takeaway</h2>
<p>When agents can write, you need more than permissions and logs. You need a system that can answer, clearly and reliably:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>who acted</li>
  <li>what they tried to do</li>
  <li>why it was allowed or blocked</li>
  <li>who approved it (if required)</li>
  <li>and proof that the record is trustworthy</li>
</ul>
<p>Signed receipts are the simplest building block that makes agent write access governable.</p>
`.trim();
