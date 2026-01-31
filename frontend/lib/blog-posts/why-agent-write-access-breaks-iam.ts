/**
 * Body HTML for "Why agent write access breaks traditional IAM".
 * Used by the first blog post (policy-as-code-for-ai-agents slug).
 */
export const WHY_AGENT_WRITE_ACCESS_BREAKS_IAM_BODY = `
<p>Traditional IAM was designed for two dominant actors:</p>
<ol class="list-decimal list-inside my-4 space-y-2">
  <li>Humans using interactive sessions (SSO + MFA + short-lived sessions)</li>
  <li>Services using stable identities (workloads, microservices) with scoped permissions and predictable call paths</li>
</ol>
<p>Tool-using AI agents are neither. They are semi-autonomous, stateful, and non-deterministic actors that can translate ambiguous instructions into concrete write operations across many systems. When you give an agent write access, you are effectively introducing a new class of principal into your environment, but most IAM stacks do not model or control this principal correctly.</p>
<p>This write-up breaks down where traditional IAM fails, the specific failure modes, and what an "agent-native" control plane must add.</p>

<hr class="my-8 border-neutral-200" />

<h2 id="section-1" class="mt-10 text-xl font-semibold text-neutral-900">1) The core mismatch: IAM authorizes identity, agents operationalize intent</h2>
<p>IAM answers:</p>
<p class="font-medium">"Given this principal, may it call this API?"</p>
<p>Agents introduce a new question:</p>
<p class="font-medium">"Given this intent, is this particular action safe and appropriate right now?"</p>
<p>Agents are intent-to-action compilers. The user says "close the ticket and notify the customer," and the agent decides:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>which ticket system endpoint to call</li>
  <li>what fields to modify</li>
  <li>what message to send</li>
  <li>whether to create follow-up tasks</li>
  <li>whether to attach logs, include PII, update a CRM record</li>
</ul>
<p>Traditional IAM policies typically bind coarse permissions to principals:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>servicenow.write</li>
  <li>salesforce.update</li>
  <li>github:write</li>
</ul>
<p>This works when the code path is stable and the developer controls what gets called. With agents, the principal is stable but the action surface is not. The agent can find new actions, new parameters, and new sequences you did not anticipate.</p>
<p><strong>The result: IAM becomes a "permit to operate" at the wrong granularity.</strong></p>

<hr class="my-8 border-neutral-200" />

<h2 id="section-2" class="mt-10 text-xl font-semibold text-neutral-900">2) The "shared bot token" trap: least privilege collapses under delegation</h2>
<p>In practice, most agent deployments start like this:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>One API key or bot account is created for "the agent"</li>
  <li>That credential is given broad access so the agent "can do its job"</li>
  <li>The agent acts on behalf of many users, teams, and tasks</li>
</ul>
<p>This breaks multiple IAM assumptions:</p>

<h3 class="mt-6 text-lg font-semibold text-neutral-900">2.1 No per-agent-instance attribution</h3>
<p>When something goes wrong, the logs show:</p>
<p class="font-medium">"bot-token-123 updated deal 789"</p>
<p>not:</p>
<p class="font-medium">"deal-update-agent instance run_2026_01_31_19_22Z updated deal 789 due to ticket INC-4451, approved by Alice"</p>
<p>IAM can tell you which identity called the API, but it cannot tell you:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>which agent instance</li>
  <li>what prompt/task context caused the action</li>
  <li>what tool-call payload the agent generated</li>
  <li>whether a human approved it</li>
  <li>what policy version was evaluated</li>
</ul>

<h3 class="mt-6 text-lg font-semibold text-neutral-900">2.2 Delegation becomes indistinguishable</h3>
<p>An agent often needs to act with delegated authority from a user:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>"close my ticket"</li>
  <li>"update my customer record"</li>
  <li>"approve this refund"</li>
</ul>
<p>Traditional delegation patterns (OAuth scopes, impersonation, service accounts) were not built for high-frequency, multi-step, tool-chaining automation where the agent is making decisions mid-flight.</p>
<p>So teams either:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>give the agent broad rights (unsafe), or</li>
  <li>keep it read-only (limits product), or</li>
  <li>build a custom patchwork of checks per tool (slow, inconsistent)</li>
</ul>

<hr class="my-8 border-neutral-200" />

<h2 id="section-3" class="mt-10 text-xl font-semibold text-neutral-900">3) Coarse scopes are too blunt for agent behavior</h2>
<p>IAM permissions tend to be shaped like:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>system-level scopes (Salesforce: update objects)</li>
  <li>role-level permissions (Jira: edit issues)</li>
  <li>API-wide grants (internal service: write access)</li>
</ul>
<p>Agents need enforcement at the level of:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>action type</li>
  <li>resource</li>
  <li>field-level constraints</li>
  <li>amount/risk thresholds</li>
  <li>contextual conditions</li>
  <li>human approval gates</li>
</ul>
<p>Example: a CRM update agent.</p>
<p>IAM can express:</p>
<p class="font-medium">allow crm.deal.update</p>
<p>But the real risk boundaries are:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>allow updating stage only for deals assigned to this rep</li>
  <li>allow amount changes up to $10k</li>
  <li>require approval for "Closed Won/Lost"</li>
  <li>deny edits to "billing_contact_email" or "discount_rate"</li>
  <li>rate limit changes per hour</li>
  <li>require ticket reference for certain fields</li>
</ul>
<p>This is not a "who can access Salesforce" problem. It is a "what is this specific write operation and is it safe" problem.</p>
<p>Traditional IAM does not naturally model this because it was not designed to evaluate arbitrary payload semantics per request.</p>

<hr class="my-8 border-neutral-200" />

<h2 id="section-4" class="mt-10 text-xl font-semibold text-neutral-900">4) Agents are non-deterministic: permissioning must assume drift</h2>
<p>A microservice with write access is deterministic code you control. An agent is a system that can:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>be updated frequently (model upgrades, prompt changes)</li>
  <li>change behavior based on context</li>
  <li>discover new ways to accomplish a goal</li>
  <li>tool-chain in unexpected sequences</li>
</ul>
<p>Even if you give it the same IAM role, its operational behavior can drift.</p>
<p>That drift creates a governance gap:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>The permission set remains constant.</li>
  <li>The agent's behavior changes.</li>
</ul>
<p>This breaks the safety model most IAM programs rely on: stable code + stable scopes.</p>

<hr class="my-8 border-neutral-200" />

<h2 id="section-5" class="mt-10 text-xl font-semibold text-neutral-900">5) "Write access" is a high-stakes boundary, and IAM is missing an approval plane</h2>
<p>In many organizations, the most sensitive operations are gated by human approvals:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>closing a major incident</li>
  <li>changing production config</li>
  <li>refunding above a threshold</li>
  <li>merging to main</li>
  <li>provisioning access</li>
</ul>
<p>IAM can enforce "only users with role X can do Y," but it does not provide:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>interactive approvals for a specific action attempt</li>
  <li>a durable record that "Alice approved this agent action"</li>
  <li>a policy-driven routing system ("send approval to #security-approvals if risk=high")</li>
</ul>
<p>Without an approval plane, teams fall back to:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>manual processes outside the system (Slack messages, tickets)</li>
  <li>brittle internal approval workflows tied to one tool</li>
  <li>"just let the agent do it" and hope logging is enough</li>
</ul>
<p>Agents need approvals as a first-class authorization outcome:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>allow</li>
  <li>deny</li>
  <li>require_approval</li>
</ul>
<p>Classic IAM typically has only:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>allow</li>
  <li>deny</li>
</ul>

<hr class="my-8 border-neutral-200" />

<h2 id="section-6" class="mt-10 text-xl font-semibold text-neutral-900">6) Audit and compliance requirements are stronger than "logs exist"</h2>
<p>Security teams do not just need "we logged it." They need:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>integrity: logs cannot be tampered with</li>
  <li>non-repudiation: you can prove the system made the decision</li>
  <li>traceability: who/what/why for each write</li>
  <li>policy evidence: what policy was applied at that time</li>
  <li>context evidence: request and response hashes, risk score</li>
</ul>
<p>Traditional IAM logs often:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>live inside each tool (Salesforce logs, Jira logs, GitHub audit logs)</li>
  <li>have inconsistent schemas</li>
  <li>do not include agent reasoning or tool payload</li>
  <li>cannot be cryptographically verified end-to-end</li>
</ul>
<p>As soon as an agent can write to multiple tools, your audit trail fragments across systems. The risk posture is governed by the weakest logging surface.</p>
<p><strong>Agents require a single canonical action ledger with tamper-evident receipts.</strong></p>

<hr class="my-8 border-neutral-200" />

<h2 id="section-7" class="mt-10 text-xl font-semibold text-neutral-900">7) The real failure mode: IAM "authorizes the agent," but does not control the write</h2>
<p>A concise way to put it:</p>
<p>IAM can authorize an identity to call an API, but it cannot reliably authorize each agent-generated write in a way that is least-privilege, approval-aware, and audit-grade.</p>
<p>That is why "agent write access breaks IAM." Not because IAM is bad, but because the object being controlled has changed.</p>

<hr class="my-8 border-neutral-200" />

<h2 id="section-8" class="mt-10 text-xl font-semibold text-neutral-900">8) What an agent-native authorization layer must add</h2>
<p>If you want an actionable checklist, the missing pieces are:</p>

<h3 class="mt-6 text-lg font-semibold text-neutral-900">8.1 Agent and instance identity</h3>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>Agents are first-class principals</li>
  <li>Each runtime instance has its own identity and credentials</li>
  <li>Credentials are revocable and time-bound</li>
</ul>

<h3 class="mt-6 text-lg font-semibold text-neutral-900">8.2 Action-level policies (not just API scopes)</h3>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>policy evaluates: action + resource + payload constraints + context</li>
  <li>field-level and threshold constraints</li>
  <li>rate limiting and anomaly hooks</li>
</ul>

<h3 class="mt-6 text-lg font-semibold text-neutral-900">8.3 Approvals as an authorization outcome</h3>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>policy can return pending approval</li>
  <li>approvals have approver identity + timestamp + rationale</li>
  <li>approvals are bound to the exact request hash</li>
</ul>

<h3 class="mt-6 text-lg font-semibold text-neutral-900">8.4 Signed receipts (tamper-evident audit)</h3>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>every allow/deny/approval decision emits a receipt</li>
  <li>receipts include: identity, policy version, hashes, outcome</li>
  <li>receipts are verifiable (HMAC or signatures) and append-only</li>
</ul>

<h3 class="mt-6 text-lg font-semibold text-neutral-900">8.5 Central gateway between agents and tools</h3>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>agents never call tools directly</li>
  <li>gateway is the enforcement and logging point</li>
  <li>connectors handle tool auth centrally</li>
</ul>
<p>This is the shift from "IAM for systems" to "authorization for agent actions."</p>

<hr class="my-8 border-neutral-200" />

<h2 id="section-9" class="mt-10 text-xl font-semibold text-neutral-900">9) Concrete example: same IAM role, different outcomes</h2>
<p>Assume an agent has crm.write.</p>
<p><strong>Scenario A: low risk</strong></p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>update deal notes</li>
  <li>amount change: $500</li>
  <li>stage unchanged</li>
</ul>
<p>Outcome: allow, auto-execute.</p>
<p><strong>Scenario B: high risk</strong></p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>move deal to Closed Won</li>
  <li>amount change: $50,000</li>
  <li>updates discount_rate</li>
</ul>
<p>Outcome: require approval or deny.</p>
<p>IAM sees both as crm.write. Agent-native authorization distinguishes them.</p>

<hr class="my-8 border-neutral-200" />

<h2 id="section-10" class="mt-10 text-xl font-semibold text-neutral-900">10) Summary</h2>
<p>Agents break traditional IAM because IAM is built around stable principals and coarse-grained permissions, while agents generate diverse, high-impact write operations that require:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>action-level least privilege</li>
  <li>contextual constraints</li>
  <li>approvals for high-risk writes</li>
  <li>strong, verifiable audit trails</li>
  <li>per-agent-instance attribution</li>
</ul>
<p>If you are letting agents write into production systems, you need a control plane that sits between agents and tools and treats "each write" as the unit of authorization.</p>
`.trim();
