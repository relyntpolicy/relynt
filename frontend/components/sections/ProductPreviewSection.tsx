import { Row } from "@/components/landing/Frame";

const accent = "rgb(255 79 0)";

const receiptRows = [
  { id: "rct_8f3a...e91d", agent: "sales-copilot", action: "update_deal", resource: "crm:deal:123", decision: "approved", risk: "high", time: "2m ago", isNew: true },
  { id: "rct_c21b...f4a2", agent: "support-bot", action: "close_ticket", resource: "ticket:INC-4451", decision: "allowed", risk: "low", time: "5m ago", isNew: false },
  { id: "rct_7e9d...b83c", agent: "data-sync", action: "modify_contact", resource: "crm:contact:891", decision: "denied", risk: "high", time: "8m ago", isNew: false },
  { id: "rct_4f1a...d7e5", agent: "sales-copilot", action: "update_deal", resource: "crm:deal:456", decision: "approved", risk: "medium", time: "12m ago", isNew: false },
  { id: "rct_a93f...c2b1", agent: "ops-agent", action: "create_record", resource: "crm:deal:789", decision: "allowed", risk: "low", time: "15m ago", isNew: false },
];

function DecisionBadge({ decision }: { decision: string }) {
  const styles: Record<string, { bg: string; text: string; dot: string }> = {
    approved: { bg: "rgb(255 79 0 / 0.1)", text: accent, dot: accent },
    allowed: { bg: "oklch(0.6 0.2 145 / 0.1)", text: "oklch(0.6 0.2 145)", dot: "oklch(0.6 0.2 145)" },
    denied: { bg: "oklch(0.55 0.22 25 / 0.1)", text: "oklch(0.55 0.22 25)", dot: "oklch(0.55 0.22 25)" },
    pending: { bg: "oklch(0.7 0.16 80 / 0.1)", text: "oklch(0.7 0.16 80)", dot: "oklch(0.7 0.16 80)" },
  };
  const s = styles[decision] || styles.allowed;
  return (
    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider" style={{ background: s.bg, color: s.text }}>
      <span className="w-1 h-1 rounded-full" style={{ background: s.dot }} />
      {decision}
    </span>
  );
}

function RiskBadge({ risk }: { risk: string }) {
  const colors: Record<string, string> = {
    high: "oklch(0.7 0.19 25)",
    medium: "oklch(0.78 0.15 80)",
    low: "oklch(0.7 0.03 50)",
  };
  return <span className="text-[10px] font-mono uppercase tracking-wider" style={{ color: colors[risk] || colors.low }}>{risk}</span>;
}

function Sparkline({ data, color, width = 64, height = 24 }: { data: number[]; color: string; width?: number; height?: number }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((v - min) / range) * height * 0.8 - height * 0.1;
    return `${x},${y}`;
  }).join(" ");
  const gradId = `spark-${color.replace(/[^a-z0-9]/g, "")}`;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} fill="none" className="shrink-0">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.2" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polyline points={points} stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <polygon points={`0,${height} ${points} ${width},${height}`} fill={`url(#${gradId})`} />
    </svg>
  );
}

const stats = [
  { label: "Total receipts", value: "1,247", change: "+12%", changeUp: true, sparkData: [3, 5, 4, 7, 6, 9, 8, 11, 10, 14, 12, 15], color: accent },
  { label: "Approval rate", value: "94%", change: "+2.1%", changeUp: true, sparkData: [88, 89, 91, 90, 92, 91, 93, 92, 94, 93, 94, 94], color: "oklch(0.6 0.2 145)" },
  { label: "Avg latency", value: "23ms", change: "-8ms", changeUp: true, sparkData: [45, 38, 35, 31, 29, 28, 26, 25, 24, 23, 23, 23], color: "rgb(143 143 135)" },
  { label: "Active agents", value: "8", change: "+3", changeUp: true, sparkData: [2, 2, 3, 3, 4, 5, 5, 6, 6, 7, 8, 8], color: "oklch(0.7 0.16 80)" },
];

const sidebarNav = [
  { label: "Dashboard", active: false, icon: <path d="M3 3h7v7H3V3zm11 0h7v7h-7V3zM3 14h7v7H3v-7zm11 0h7v7h-7v-7z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /> },
  { label: "Receipts", active: true, icon: <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /> },
  { label: "Policies", active: false, icon: <path d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /> },
  { label: "Agents", active: false, icon: <path d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /> },
  { label: "Settings", active: false, icon: <path d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /> },
];

const filterChips = [
  { label: "All decisions", active: true },
  { label: "Approved", active: false },
  { label: "Denied", active: false },
  { label: "High risk", active: false },
];

export function ProductPreviewSection() {
  return (
    <Row n="08" dark className="s-pad py-20 lg:py-32">
      <p className="s-chip">The dashboard</p>
      <h2 className="s-h2 mt-6 max-w-3xl">Every action. Visible. Controllable.</h2>
      <p className="s-lede mt-6 max-w-2xl">
        Real-time visibility into every agent write, policy decision, and approval across your organization.
      </p>

      <div className="mt-10 lg:mt-12">
          <div data-reveal="block" className="s-dots relative border border-rule">
            {/* App layout: sidebar + main */}
            <div className="flex" style={{ background: "rgb(17 17 16)" }}>
              {/* Sidebar */}
              <div
                className="hidden lg:flex flex-col w-[200px] shrink-0 py-3"
                style={{ background: "rgb(17 17 16)", borderRight: "1px solid rgb(44 44 41 / 1)" }}
              >
                {/* Org selector */}
                <div className="px-3 mb-4">
                  <div className="flex items-center gap-2.5 px-2.5 py-2" style={{ background: "rgb(26 26 24 / 0.5)", border: "1px solid rgb(44 44 41 / 1)" }}>
                    <div className="w-6 h-6 flex items-center justify-center text-[10px] font-bold shrink-0" style={{ background: `rgb(255 79 0 / 0.2)`, color: accent, border: `1px solid rgb(255 79 0 / 0.15)` }}>A</div>
                    <div className="min-w-0">
                      <div className="text-[11px] font-medium text-white/90 truncate">Acme Corp</div>
                      <div className="text-[9px] text-white/90 font-mono">Pro plan</div>
                    </div>
                    <svg viewBox="0 0 16 16" fill="none" className="w-3 h-3 text-white/55 ml-auto shrink-0"><path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </div>
                </div>

                {/* Nav items */}
                <nav className="flex-1 px-2 space-y-0.5">
                  {sidebarNav.map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center gap-2.5 px-2.5 py-2 text-[12px] transition-colors"
                      style={{
                        background: item.active ? "rgb(255 79 0 / 0.08)" : "transparent",
                        color: item.active ? "rgb(255 255 255)" : "oklch(0.72 0.01 50)",
                        borderLeft: item.active ? `2px solid rgb(255 79 0 / 0.6)` : "2px solid transparent",
                      }}
                    >
                      <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" style={{ color: item.active ? "rgb(255 79 0 / 0.7)" : "oklch(0.62 0.01 50)" }}>{item.icon}</svg>
                      <span className="font-medium">{item.label}</span>
                      {item.label === "Receipts" && (
                        <span className="ml-auto text-[9px] font-mono px-1.5 py-0.5" style={{ background: "rgb(255 79 0 / 0.1)", color: "rgb(255 79 0 / 0.7)" }}>142</span>
                      )}
                    </div>
                  ))}
                </nav>

                {/* Sidebar footer */}
                <div className="px-3 mt-4 pt-3" style={{ borderTop: "1px solid rgb(44 44 41 / 1)" }}>
                  <div className="flex items-center gap-2 px-2">
                    <div className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold" style={{ background: "rgb(44 44 41)", color: "oklch(0.75 0.01 50)" }}>J</div>
                    <span className="text-[11px] text-white/70 truncate">jane@acme.com</span>
                  </div>
                </div>
              </div>

              {/* Main content area */}
              <div className="flex-1 min-w-0">
                {/* Stats row */}
                <div className="px-4 lg:px-5 py-4 grid grid-cols-2 lg:grid-cols-4 gap-3" style={{ borderBottom: "1px solid rgb(44 44 41 / 1)" }}>
                  {stats.map((stat, i) => (
                    <div
                      key={stat.label}
                      className=" px-3 py-2.5"
                      style={{ background: "rgb(26 26 24 / 0.6)", border: "1px solid rgb(44 44 41 / 1)" }}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[10px] text-white/65 uppercase tracking-wider font-mono">{stat.label}</span>
                        <Sparkline data={stat.sparkData} color={stat.color} width={48} height={18} />
                      </div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-lg font-semibold font-mono" style={{ color: "oklch(0.9 0.005 50)" }}>{stat.value}</span>
                        <span className="text-[10px] font-mono" style={{ color: stat.changeUp ? "oklch(0.6 0.2 145 / 0.7)" : "oklch(0.55 0.22 25 / 0.7)" }}>{stat.change}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Toolbar */}
                <div className="px-4 lg:px-5 py-3 flex items-center gap-3 flex-wrap" style={{ borderBottom: "1px solid rgb(44 44 41 / 1)" }}>
                  <div className="flex items-center gap-2 px-3 py-1.5 flex-1 min-w-[160px] max-w-[240px]" style={{ background: "rgb(26 26 24 / 0.5)", border: "1px solid rgb(44 44 41 / 1)" }}>
                    <svg viewBox="0 0 16 16" fill="none" className="w-3 h-3 text-white/55 shrink-0"><path d="M11.742 10.344a6.5 6.5 0 10-1.397 1.398h-.001c.03.04.062.078.098.115l3.85 3.85a1 1 0 001.415-1.414l-3.85-3.85a1.007 1.007 0 00-.115-.1zM12 6.5a5.5 5.5 0 11-11 0 5.5 5.5 0 0111 0z" fill="currentColor" /></svg>
                    <span className="text-[11px] text-white/55 font-mono">Search receipts...</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {filterChips.map((chip) => (
                      <span key={chip.label} className="px-2.5 py-1 text-[10px] font-mono transition-colors" style={{
                        background: chip.active ? "rgb(255 79 0 / 0.1)" : "rgb(26 26 24 / 0.5)",
                        color: chip.active ? accent : "oklch(0.7 0.01 50)",
                        border: `1px solid ${chip.active ? "rgb(255 79 0 / 0.2)" : "rgb(44 44 41 / 1)"}`,
                      }}>{chip.label}</span>
                    ))}
                  </div>
                  <div className="hidden md:flex items-center gap-1.5 ml-auto">
                    <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: "oklch(0.6 0.2 145)" }} />
                    <span className="text-[10px] font-mono text-white/90">Live</span>
                  </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto px-3 py-2 lg:px-4"><div className="min-w-[44rem]">
                  <div className="grid grid-cols-[1.1fr_0.8fr_0.8fr_1fr_0.6fr_0.45fr_0.45fr] gap-2 px-3 py-2 text-[10px] font-mono text-white/55 uppercase tracking-wider" style={{ borderBottom: "1px solid rgb(44 44 41 / 1)" }}>
                    <span>Receipt</span><span>Agent</span><span>Action</span><span >Resource</span><span>Decision</span><span >Risk</span><span className="text-right">Time</span>
                  </div>
                  <div>
                    {receiptRows.map((row, i) => (
                      <div
                        key={row.id}
                        className="grid grid-cols-[1.1fr_0.8fr_0.8fr_1fr_0.6fr_0.45fr_0.45fr] gap-2 px-3 py-2.5 items-center relative group"
                        style={{
                          background: i % 2 === 0 ? "transparent" : "rgb(26 26 24 / 0.3)",
                          borderBottom: i < receiptRows.length - 1 ? "1px solid rgb(26 26 24 / 0.3)" : "none",
                        }}
                      >
                        {row.isNew && (
                          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-6 rounded-full animate-pulse" style={{ background: accent, boxShadow: `0 0 8px rgb(255 79 0 / 0.4)` }} />
                        )}
                        <span className="truncate font-mono text-[11px]" style={{ color: accent }}>{row.id}</span>
                        <span className="text-[11px] text-white/80 truncate">{row.agent}</span>
                        <span className="text-[11px] font-mono text-white/70 truncate">{row.action}</span>
                        <span className="text-[11px] font-mono text-white/90 truncate">{row.resource}</span>
                        <DecisionBadge decision={row.decision} />
                        <span ><RiskBadge risk={row.risk} /></span>
                        <span className="text-[10px] text-white/55 text-right font-mono">{row.time}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center justify-between px-3 py-2.5 mt-1" style={{ borderTop: "1px solid rgb(44 44 41 / 1)" }}>
                    <span className="text-[10px] font-mono text-white/55">Showing 5 of 1,247 receipts</span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3].map((p) => (
                        <span key={p} className="w-6 h-6 flex items-center justify-center text-[10px] font-mono" style={{
                          background: p === 1 ? "rgb(255 79 0 / 0.1)" : "transparent",
                          color: p === 1 ? accent : "oklch(0.62 0.01 50)",
                          border: p === 1 ? "1px solid rgb(255 79 0 / 0.2)" : "1px solid transparent",
                        }}>{p}</span>
                      ))}
                      <span className="text-[10px] text-white/45 mx-1">...</span>
                      <span className="w-6 h-6 flex items-center justify-center text-[10px] font-mono text-white/90">42</span>
                    </div>
                  </div>
                </div></div>
              </div>
            </div>
          </div>
        </div>
    </Row>
  );
}
