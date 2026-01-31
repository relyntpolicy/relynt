/**
 * Body HTML for "Least privilege for agent tools: a practical checklist".
 * Used by the blog post (least-privilege-by-action slug).
 */
export const LEAST_PRIVILEGE_FOR_AGENT_TOOLS_BODY = `
<p>When an AI agent can call tools, "least privilege" stops being a nice security principle and becomes the difference between a safe product and a future incident.</p>
<p>Most teams fail here in predictable ways:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>one shared bot token</li>
  <li>broad tool scopes "so it works"</li>
  <li>no field-level boundaries</li>
  <li>no approval gates</li>
  <li>logs that cannot answer "why was this allowed?"</li>
</ul>
<p>This checklist is the practical version of least privilege for agent tooling: what to scope, what to deny, when to require approval, and how to keep automation usable.</p>

<hr class="my-8 border-neutral-200" />

<h2 id="goal" class="mt-10 text-xl font-semibold text-neutral-900">The goal</h2>
<p>Least privilege for agent tools means:</p>
<p><strong>An agent should only be able to perform the minimum set of actions necessary, on the minimum set of resources, under the minimum set of conditions, with higher-risk actions gated and provable.</strong></p>
<p>The "agent" here includes:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>the model-driven agent runtime</li>
  <li>any tool connector credentials it uses</li>
  <li>any delegated user authority it may receive</li>
</ul>

<hr class="my-8 border-neutral-200" />

<h2 id="inventory" class="mt-10 text-xl font-semibold text-neutral-900">1) Inventory and classify your agent actions</h2>
<p>Start by listing the actions your agent can perform. Do not list "tools." List verbs.</p>
<p>Examples:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>create_ticket</li>
  <li>update_ticket_status</li>
  <li>update_deal_stage</li>
  <li>add_crm_note</li>
  <li>create_issue</li>
  <li>merge_pull_request</li>
  <li>provision_user_access</li>
</ul>
<p>Then classify each action by risk:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li><strong>Low risk:</strong> reversible, limited impact, internal-only</li>
  <li><strong>Medium risk:</strong> affects workflow state, touches customer data</li>
  <li><strong>High risk:</strong> money, access, production config, irreversible state transitions</li>
</ul>
<p>If you cannot classify actions, you will over-approve or over-deny.</p>

<hr class="my-8 border-neutral-200" />

<h2 id="scope-action" class="mt-10 text-xl font-semibold text-neutral-900">2) Scope by action first, not by tool</h2>
<p>Tool-wide scopes ("crm.write", "jira.edit") are too broad for agents.</p>
<p>Least privilege for agents should start with:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>allowed actions (what verbs)</li>
  <li>mapped to tool operations behind the scenes</li>
</ul>
<p>This makes policy stable even if your tool integration changes.</p>

<hr class="my-8 border-neutral-200" />

<h2 id="scope-resource" class="mt-10 text-xl font-semibold text-neutral-900">3) Scope by resource with explicit boundaries</h2>
<p>For every action, define what resources it can touch.</p>
<p><strong>Good scoping:</strong></p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>"Deals assigned to this team"</li>
  <li>"Tickets in project X"</li>
  <li>"Repos in org Y, excluding production repos"</li>
  <li>"Users in tenant Z"</li>
</ul>
<p><strong>Bad scoping:</strong></p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>"All deals"</li>
  <li>"All tickets"</li>
  <li>"Any repo"</li>
</ul>
<p><strong>Practical patterns:</strong></p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>by project, team, tenant, or namespace</li>
  <li>by tags/labels (e.g., only tickets labeled "agent-managed")</li>
  <li>by environment (staging-only by default)</li>
</ul>

<hr class="my-8 border-neutral-200" />

<h2 id="fields" class="mt-10 text-xl font-semibold text-neutral-900">4) Restrict fields and state transitions</h2>
<p>This is where most agent deployments either become unsafe or unusable.</p>

<h3 class="mt-6 text-lg font-semibold text-neutral-900">Field-level controls</h3>
<p>Define:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>writable fields (allowlist)</li>
  <li>sensitive fields (denylist)</li>
  <li>validation rules (format, length, allowed values)</li>
</ul>
<p>Examples:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>allow update to status, priority, notes</li>
  <li>deny update to billing_email, discount_rate, role, permissions</li>
</ul>

<h3 class="mt-6 text-lg font-semibold text-neutral-900">State transition controls</h3>
<p>Some changes are high risk because they carry business meaning:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>"Closed Won"</li>
  <li>"Resolved"</li>
  <li>"Refunded"</li>
  <li>"Provisioned"</li>
</ul>
<p>For these, require:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>approval, or</li>
  <li>additional conditions (ticket reference, manager role, etc.)</li>
</ul>

<hr class="my-8 border-neutral-200" />

<h2 id="guardrails" class="mt-10 text-xl font-semibold text-neutral-900">5) Add thresholds and guardrails that preserve automation</h2>
<p>Approvals should be the exception, not the default.</p>
<p>Use guardrails that keep routine work automatic:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>max value changes (e.g., amount change limit)</li>
  <li>rate limits (per hour/day)</li>
  <li>batch limits (max items per run)</li>
  <li>time windows (only during business hours)</li>
  <li>anomaly flags (spike in changes triggers approval mode)</li>
</ul>
<p>These reduce risk without creating approval bottlenecks.</p>

<hr class="my-8 border-neutral-200" />

<h2 id="prepare-commit" class="mt-10 text-xl font-semibold text-neutral-900">6) Separate "prepare" from "commit"</h2>
<p>A powerful least-privilege tactic is making agents do prep work automatically, but gate the irreversible write.</p>
<p><strong>Pattern:</strong></p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>prepare: gather info, draft changes, propose diff</li>
  <li>commit: execute write after approval (or tighter policy)</li>
</ul>
<p>Examples:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>draft customer email → human sends</li>
  <li>propose incident resolution summary → commander closes</li>
  <li>create PR with changes → reviewer merges</li>
</ul>
<p>This keeps the agent useful while containing blast radius.</p>

<hr class="my-8 border-neutral-200" />

<h2 id="approvals" class="mt-10 text-xl font-semibold text-neutral-900">7) Require approvals only for truly high-impact writes</h2>
<p>Approvals should trigger when:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>the action is irreversible or expensive to undo</li>
  <li>it crosses a trust boundary (access, money, production)</li>
  <li>it changes business-critical state</li>
  <li>it touches sensitive data fields</li>
  <li>it deviates from normal behavior (anomaly)</li>
</ul>
<p>Also ensure approvals are:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>routed to the right owner group</li>
  <li>presented with clear context and a diff-like summary</li>
  <li>recorded as evidence</li>
</ul>
<p>If approvals are noisy, they will be bypassed.</p>

<hr class="my-8 border-neutral-200" />

<h2 id="identity" class="mt-10 text-xl font-semibold text-neutral-900">8) Make identity and delegation explicit</h2>
<p>Least privilege collapses if you cannot say who the agent is and what authority it is using.</p>
<p>At minimum, be able to answer:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>which agent performed this action</li>
  <li>which run/instance</li>
  <li>whether it was acting for a user or as itself</li>
  <li>who owns the agent</li>
</ul>
<p>Even if your product does not support full delegation, your audit trail should clearly show whether the agent operated under user context or system context.</p>

<hr class="my-8 border-neutral-200" />

<h2 id="credentials" class="mt-10 text-xl font-semibold text-neutral-900">9) Centralize tool credentials and minimize their scope</h2>
<p>A common failure is giving the agent a powerful tool token because it is convenient.</p>
<p>Practical guardrails:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>store tool credentials centrally (not in the agent runtime)</li>
  <li>rotate credentials</li>
  <li>limit tokens to the smallest tool permissions possible</li>
  <li>separate tokens by environment and by action class if needed</li>
</ul>
<p>You want the agent runtime to be unable to bypass your controls by calling the tool directly.</p>

<hr class="my-8 border-neutral-200" />

<h2 id="provable" class="mt-10 text-xl font-semibold text-neutral-900">10) Make every decision provable</h2>
<p>Least privilege is not only about preventing actions. It is about showing evidence that controls were applied.</p>
<p>You should have a record for:</p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>denied actions (and why)</li>
  <li>approved actions (and who approved)</li>
  <li>executed actions (and whether they succeeded)</li>
</ul>
<p>This turns "we think we are safe" into "we can prove it."</p>

<hr class="my-8 border-neutral-200" />

<h2 id="checklist" class="mt-10 text-xl font-semibold text-neutral-900">A practical checklist you can use in reviews</h2>

<p><strong>Action scope</strong></p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>List all agent actions as verbs (not tools)</li>
  <li>Categorize each action by risk</li>
</ul>

<p><strong>Resource scope</strong></p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>Define explicit resource boundaries (tenant/project/team)</li>
  <li>Default to staging-only unless justified</li>
</ul>

<p><strong>Payload constraints</strong></p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>Allowlist writable fields</li>
  <li>Denylist sensitive fields</li>
  <li>Restrict state transitions</li>
</ul>

<p><strong>Guardrails</strong></p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>Threshold limits for amounts and counts</li>
  <li>Rate limits per run/day</li>
  <li>Prepare vs commit separation</li>
</ul>

<p><strong>Approvals</strong></p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>Approval required only for high-risk actions</li>
  <li>Approval routing to correct owners</li>
  <li>Approval prompt includes context and diffs</li>
</ul>

<p><strong>Identity and credentials</strong></p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>Clear agent identity and ownership</li>
  <li>Centralized tool credentials</li>
  <li>Tool tokens are scoped and rotatable</li>
</ul>

<p><strong>Evidence</strong></p>
<ul class="list-disc list-inside my-4 space-y-1">
  <li>Every attempt is recorded (allow/deny/approval)</li>
  <li>Investigation can answer who/what/why quickly</li>
</ul>
<p>If you can check these boxes, you will pass most enterprise "agent safety" scrutiny—and you will avoid the trap of shipping an agent that only works in demo environments.</p>

<hr class="my-8 border-neutral-200" />

<h2 id="closing" class="mt-10 text-xl font-semibold text-neutral-900">Closing</h2>
<p>Agents are powerful because they can take action. Least privilege is how you let them take action without turning your systems into an experiment.</p>
<p>Start with action-level scope, narrow the resource surface, constrain payloads, add guardrails, and reserve approvals for true exceptions.</p>
<p>That's how you keep automation alive while keeping risk bounded.</p>
`.trim();
