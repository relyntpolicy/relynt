/**
 * Body HTML for "Designing approvals that do not kill automation".
 * Used by the third blog post (slack-approvals-human-in-the-loop slug).
 */
export const DESIGNING_APPROVALS_THAT_DO_NOT_KILL_AUTOMATION_BODY = `
<p>Approvals are the fastest way to make agent writes safe. They are also the fastest way to make agents useless.</p>
<p>If every meaningful action requires a human click, your "automation" becomes a queue. The goal is not "approval everywhere." The goal is approval where it buys down real risk, while keeping low-risk work flowing automatically.</p>
<p>This post lays out a practical approach to designing approvals that preserve velocity: what to gate, how to present decisions, and how to avoid approval fatigue.</p>

<hr class="my-8 border-neutral-200" />

<h2 id="failure-modes" class="mt-10 text-xl font-semibold text-neutral-900">The failure modes</h2>

<h3 class="mt-6 text-lg font-semibold text-neutral-900">1) Blanket approvals</h3>
<p>Teams ship approvals as a universal rule: "All writes require approval."</p>
<p>Outcome: users stop using the agent because the latency is too high.</p>

<h3 class="mt-6 text-lg font-semibold text-neutral-900">2) Unclear approval prompts</h3>
<p>Approvers get messages like: "Agent wants to update a deal. Approve?"</p>
<p>Outcome: approvals become random, rubber-stamped, or always denied.</p>

<h3 class="mt-6 text-lg font-semibold text-neutral-900">3) Approval fatigue</h3>
<p>If people see 50 requests a day, they stop thinking.</p>
<p>Outcome: security theater, not security.</p>

<h3 class="mt-6 text-lg font-semibold text-neutral-900">4) Approval bypass pressure</h3>
<p>When approvals slow things down, teams look for ways around them: broader scopes, shared tokens, or "temporary" exceptions.</p>
<p>Outcome: your controls erode over time.</p>

<hr class="my-8 border-neutral-200" />

<h2 id="mental-model" class="mt-10 text-xl font-semibold text-neutral-900">A better mental model: approvals are for exceptions, not the default</h2>
<p>The right baseline is:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>Allow low-risk actions under strict limits</li>
  <li>Deny obviously unsafe actions</li>
  <li>Require approval only when risk is meaningful and the outcome is hard to reverse</li>
</ul>
<p>That triage—allow / deny / approve—keeps automation alive.</p>

<hr class="my-8 border-neutral-200" />

<h2 id="what-require" class="mt-10 text-xl font-semibold text-neutral-900">What should require approval?</h2>
<p>A clean rule of thumb:</p>
<p><strong>Require approval when an action is high impact, hard to undo, or crosses a trust boundary.</strong></p>

<h3 class="mt-6 text-lg font-semibold text-neutral-900">Examples that usually deserve approval</h3>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>moving money, refunds, credits above a threshold</li>
  <li>provisioning access or changing roles/permissions</li>
  <li>closing incidents, changing production configuration</li>
  <li>merging to protected branches, deleting resources</li>
  <li>sending customer-facing communications with legal or reputational risk</li>
  <li>changing "state transitions" that have business meaning (e.g., "Closed Won")</li>
</ul>

<h3 class="mt-6 text-lg font-semibold text-neutral-900">Examples that usually should not</h3>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>updating notes, adding context, tagging, linking tickets</li>
  <li>drafting messages (with human send)</li>
  <li>read-to-write "prep" steps (fetch data, propose changes)</li>
  <li>low-dollar or low-scope updates under strict limits</li>
</ul>
<p>If your approvals are triggering on "routine hygiene," you'll kill adoption.</p>

<hr class="my-8 border-neutral-200" />

<h2 id="risk-tiers" class="mt-10 text-xl font-semibold text-neutral-900">Design approvals around risk tiers</h2>
<p>A simple risk tier model works surprisingly well:</p>

<p><strong>Tier 0: Auto-allow (low risk)</strong></p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>strict constraints (fields allowed, max amount change, rate limits)</li>
  <li>always produce a receipt</li>
  <li>optional post-action notification</li>
</ul>

<p><strong>Tier 1: Auto-allow + notify (medium risk)</strong></p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>still automatic, but notify an owner or channel</li>
  <li>gives visibility without blocking work</li>
</ul>

<p><strong>Tier 2: Approval required (high risk)</strong></p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>human must approve before execution</li>
</ul>

<p><strong>Tier 3: Deny by default (prohibited)</strong></p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>blocked always, with clear reason</li>
</ul>
<p>This allows you to preserve automation without losing control.</p>

<hr class="my-8 border-neutral-200" />

<h2 id="approval-prompt" class="mt-10 text-xl font-semibold text-neutral-900">The approval prompt is the product</h2>
<p>The number one reason approvals fail is that approvers cannot tell what they are approving.</p>
<p>A good approval request must answer, quickly:</p>
<ol class="list-decimal list-inside my-4 space-y-2">
  <li>What is changing?</li>
  <li>Why is it changing?</li>
  <li>What is the blast radius?</li>
  <li>Can I verify it?</li>
  <li>What happens if I do nothing?</li>
</ol>

<h3 class="mt-6 text-lg font-semibold text-neutral-900">What to include in an approval card</h3>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>Agent name + owner (who is responsible for this agent)</li>
  <li>Action summary in plain language</li>
  <li>Target resource (ticket, deal, repo, config key)</li>
  <li>A concise "diff" view (before → after) where applicable</li>
  <li>Risk reason (why this is being gated)</li>
  <li>Links to context (ticket, thread, record)</li>
  <li>Approve / Deny buttons</li>
  <li>Optional: "Approve once" vs "Approve for 1 hour" (advanced)</li>
</ul>

<h3 class="mt-6 text-lg font-semibold text-neutral-900">What to avoid</h3>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>raw JSON dumps</li>
  <li>vague descriptions ("update record")</li>
  <li>approvals without context links</li>
  <li>long paragraphs</li>
</ul>
<p>Approvals should feel like reviewing a pull request: clear, scannable, and grounded.</p>

<hr class="my-8 border-neutral-200" />

<h2 id="reduce-approvals" class="mt-10 text-xl font-semibold text-neutral-900">Reduce approvals by tightening policy, not by loosening control</h2>
<p>A common mistake is to remove approvals because they are annoying. The better move is to reduce how often they trigger while keeping protections.</p>
<p>Tactics that work:</p>

<h3 class="mt-6 text-lg font-semibold text-neutral-900">1) Narrow the writable surface area</h3>
<p>Instead of "agent can update a deal," define:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>which fields it can touch</li>
  <li>which deal states it can move between</li>
  <li>which amount ranges are auto-approved</li>
</ul>
<p>This converts many "approval required" events into "auto-allow under constraints."</p>

<h3 class="mt-6 text-lg font-semibold text-neutral-900">2) Use thresholds and guardrails</h3>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>dollar limits</li>
  <li>rate limits ("no more than 10 changes per hour")</li>
  <li>state transition rules ("requires approval only when moving to Closed Won/Lost")</li>
</ul>

<h3 class="mt-6 text-lg font-semibold text-neutral-900">3) Add preflight checks</h3>
<p>Before asking for approval, have the system validate:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>required metadata present</li>
  <li>target exists and is in expected state</li>
  <li>action is consistent with current context</li>
</ul>
<p>This reduces low-quality approval requests.</p>

<hr class="my-8 border-neutral-200" />

<h2 id="fatigue" class="mt-10 text-xl font-semibold text-neutral-900">Avoid approval fatigue with routing and ownership</h2>
<p>Approvals should go to the smallest accountable group.</p>
<p><strong>Best practice: route approvals by domain</strong></p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>CRM changes → sales ops approvers</li>
  <li>ticket closures → on-call / incident commanders</li>
  <li>access grants → security/IAM</li>
  <li>code changes → repo owners</li>
</ul>
<p>When approvals go to a generic channel, everyone assumes someone else will handle it.</p>
<p>Also: every agent should have a human owner. If the agent causes noise, you know who to talk to.</p>

<hr class="my-8 border-neutral-200" />

<h2 id="two-phase" class="mt-10 text-xl font-semibold text-neutral-900">Keep automation moving with "two-phase" action design</h2>
<p>For many workflows, you can split actions into:</p>
<ol class="list-decimal list-inside my-4 space-y-2">
  <li>Prepare phase (automatic): gather info, draft changes, propose diff</li>
  <li>Commit phase (approved): execute the irreversible write</li>
</ol>
<p>This dramatically reduces approval burden because:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>the approver sees a clean proposal</li>
  <li>the system does the busywork</li>
  <li>the human only authorizes the final commit</li>
</ul>
<p>Examples:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>Draft customer email → human sends</li>
  <li>Propose incident resolution steps → commander approves final close</li>
  <li>Generate PR + tests → reviewer merges</li>
</ul>

<hr class="my-8 border-neutral-200" />

<h2 id="measure" class="mt-10 text-xl font-semibold text-neutral-900">Measure approval health like a system</h2>
<p>A healthy approval system has:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>low approval volume relative to write volume</li>
  <li>high decision quality</li>
  <li>fast response time for high-risk actions</li>
  <li>low override/bypass pressure</li>
</ul>
<p>Metrics worth tracking:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>approval rate and deny rate (per agent, per action)</li>
  <li>time-to-decision (p50/p90)</li>
  <li>approval volume per approver</li>
  <li>"rework" rate (approved actions that are later reverted)</li>
  <li>frequency of emergency bypasses</li>
</ul>
<p>If your approval flow is hurting velocity, the data will show it.</p>

<hr class="my-8 border-neutral-200" />

<h2 id="relynt" class="mt-10 text-xl font-semibold text-neutral-900">How this maps to Relynt</h2>
<p>In Relynt, approvals are not an add-on. They're a first-class authorization outcome:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>allow</li>
  <li>deny</li>
  <li>require approval</li>
</ul>
<p>The product goal is to keep low-risk work automatic, and make high-risk decisions easy for humans:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>policies define when approvals are required</li>
  <li>approval cards present clear diffs and context</li>
  <li>signed receipts prove what was approved and what executed</li>
</ul>
<p>That's how you ship agents into production without turning automation into a ticket queue.</p>

<hr class="my-8 border-neutral-200" />

<h2 id="takeaway" class="mt-10 text-xl font-semibold text-neutral-900">The takeaway</h2>
<p>Approvals do not kill automation. Bad approval design does.</p>
<p>The pattern that works is:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>narrow what agents can write by default</li>
  <li>auto-allow routine work under strict guardrails</li>
  <li>require approval only for high-impact exceptions</li>
  <li>make approval prompts scannable, contextual, and diff-based</li>
  <li>measure and tune like a production system</li>
</ul>
<p>Do that, and you get both outcomes everyone wants: velocity and control.</p>
`.trim();
