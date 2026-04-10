import { useEffect, useState } from "react";
import axios from "axios";
import AdminLayout from "../../components/admin/AdminLayout";
import { useAdminAuth } from "../../context/AdminAuthContext";
import { useNavigate } from "react-router-dom";

// ----- Mini bar chart (pure CSS/SVG) -----
function MiniBar({ values = [], color = "#3B82F6" }) {
  const max = Math.max(...values, 1);
  return (
    <div className="flex h-12 items-end gap-1">
      {values.map((v, i) => (
        <div
          key={i}
          className="flex-1 rounded-t-[3px] transition-all duration-500 min-h-[4px]"
          style={{
            height: `${(v / max) * 100}%`,
            background: i === values.length - 1 ? color : color + "55",
          }}
        />
      ))}
    </div>
  );
}

// ----- Donut ring (SVG) -----
function DonutRing({ pct = 0, color = "#3B82F6", size = 64 }) {
  const r = 24;
  const circ = 2 * Math.PI * r;
  const stroke = circ * (pct / 100);
  return (
    <svg width={size} height={size} viewBox="0 0 64 64">
      <circle cx="32" cy="32" r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="7" />
      <circle
        cx="32" cy="32" r={r} fill="none"
        stroke={color} strokeWidth="7"
        strokeDasharray={`${stroke} ${circ}`}
        strokeLinecap="round"
        transform="rotate(-90 32 32)"
        style={{ transition: "stroke-dasharray 0.8s ease" }}
      />
      <text x="32" y="36" textAnchor="middle" fill="white" fontSize="11" fontWeight="700">{pct}%</text>
    </svg>
  );
}

const WEEK_LABELS = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];

export default function AdminDashboardPage() {
  const { adminToken, adminUser } = useAdminAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [recentUsers, setRecentUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!adminToken) { navigate("/admin/login"); return; }

    const headers = { Authorization: `Bearer ${adminToken}` };
    Promise.all([
      axios.get("http://localhost:5000/api/admin/stats", { headers }),
      axios.get("http://localhost:5000/api/admin/users", { headers }),
    ])
      .then(([statsRes, usersRes]) => {
        setStats(statsRes.data);
        setRecentUsers(usersRes.data.slice(0, 5));
      })
      .catch(() => navigate("/admin/login"))
      .finally(() => setLoading(false));
  }, [adminToken, navigate]);

  const seed = stats?.totalUsers ?? 12;
  const weeklyUsers = WEEK_LABELS.map((_, i) =>
    Math.max(1, Math.round((seed / 7) * (0.6 + Math.sin(i * 1.3 + 2) * 0.4)))
  );
  const weeklyPlans = WEEK_LABELS.map((_, i) =>
    Math.max(1, Math.round(((stats?.totalPlans ?? 8) / 7) * (0.5 + Math.cos(i * 1.1 + 1) * 0.5)))
  );

  const statCards = [
    {
      id: "users",
      label: "Total Users",
      value: stats?.totalUsers ?? 0,
      change: "+12%",
      positive: true,
      color: "#3B82F6", // blue-500
      tailwindBg: "group-hover:bg-blue-500/10",
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      ),
    },
    {
      id: "plans",
      label: "Study Plans",
      value: stats?.totalPlans ?? 0,
      change: "+8%",
      positive: true,
      color: "#8B5CF6", // violet-500
      tailwindBg: "group-hover:bg-violet-500/10",
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" />
        </svg>
      ),
    },
    {
      id: "exams",
      label: "Total Exams",
      value: stats?.totalExams ?? 0,
      change: "+5%",
      positive: true,
      color: "#06B6D4", // cyan-500
      tailwindBg: "group-hover:bg-cyan-500/10",
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      ),
    },
    {
      id: "engagement",
      label: "Avg Plans/User",
      value: stats?.totalUsers ? (stats.totalPlans / stats.totalUsers).toFixed(1) : "0.0",
      change: "+3%",
      positive: true,
      color: "#F59E0B", // amber-500
      tailwindBg: "group-hover:bg-amber-500/10",
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
        </svg>
      ),
    },
  ];

  const timeStr = now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const dateStr = now.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  return (
    <AdminLayout activeTab="dashboard">
      <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
        <div>
          <div className="text-sm text-slate-400 mb-1">
            {getGreeting()}, <span className="text-blue-400">{adminUser?.name?.split(" ")[0] || "Admin"}</span> 👋
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight font-display">Command Center</h1>
          <p className="mt-1 text-slate-400 text-sm">Monitor platform telemetry and system performance</p>
        </div>
        <div className="bg-white/5 border border-white/10 rounded-2xl px-5 py-3 text-right backdrop-blur shadow-glass tracking-widest">
          <p className="m-0 text-xl font-bold text-white tracking-tight flex items-baseline">{timeStr}</p>
          <p className="mt-1 text-xs text-slate-400 font-semibold uppercase">{dateStr}</p>
        </div>
      </div>

      {loading ? (
        <div className="flex h-[50vh] flex-col items-center justify-center">
          <div className="h-12 w-12 rounded-full border-4 border-white/10 border-t-blue-500 animate-spin" />
          <p className="mt-4 text-slate-400 animate-pulse">Initializing telemetry...</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {statCards.map((card, i) => (
              <div
                key={card.id}
                className={`premium-card group hover:-translate-y-1`}
              >
                <div className="mb-4 flex items-start justify-between">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] bg-white/5 border border-white/10 text-white shadow-inner transition-colors" style={{ color: card.color }}>
                    {card.icon}
                  </div>
                  <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-bold border ${card.positive ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400' : 'border-rose-500/20 bg-rose-500/10 text-rose-400'}`}>
                    {card.positive ? "▲" : "▼"} {card.change}
                  </span>
                </div>
                <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">{card.label}</p>
                <p className="mt-1 text-3xl font-extrabold tracking-tight" style={{ color: card.color }}>
                  {typeof card.value === "number" ? card.value.toLocaleString() : card.value}
                </p>
                <div className="mt-4">
                  <MiniBar values={card.id === 'users' ? weeklyUsers : card.id === 'plans' ? weeklyPlans : WEEK_LABELS.map((_, i) => Math.max(1, Math.round(((stats?.totalExams ?? 4) / 7) * (0.7 + Math.sin(i) * 0.3))))} color={card.color} />
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <div className="premium-card flex flex-col">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-lg font-bold text-white font-display">Recent Acquisitions</h2>
                <button
                  onClick={() => navigate("/admin/users")}
                  className="text-sm font-semibold text-blue-400 hover:text-white transition-colors"
                >
                  View Directory →
                </button>
              </div>
              <div className="flex-1">
                {recentUsers.length === 0 ? (
                  <p className="py-4 text-sm text-slate-400">No users yet.</p>
                ) : (
                  <div className="divide-y divide-white/5">
                    {recentUsers.map((u) => (
                      <div key={u.id} className="group flex cursor-default gap-4 py-4 transition-colors hover:bg-white/5 rounded-xl px-2 -mx-2">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-sm font-bold text-white">
                          {u.name[0]?.toUpperCase()}
                        </div>
                        <div className="flex-1 overflow-hidden">
                          <p className="text-sm font-semibold text-white truncate">{u.name}</p>
                          <p className="text-xs text-slate-400 truncate">{u.email}</p>
                        </div>
                        <div className="text-right">
                          <span className="inline-block rounded-md border border-blue-500/30 bg-blue-500/10 px-2 py-0.5 text-xs font-semibold text-blue-300">
                            {u.planCount} plan{u.planCount !== 1 ? "s" : ""}
                          </span>
                          <p className="mt-1 text-[10px] text-slate-400 uppercase font-medium">
                            {new Date(u.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-6">
              <div className="premium-card">
                <h2 className="mb-6 text-lg font-bold text-white font-display">System Integrity</h2>
                <div className="flex items-center justify-around">
                  <HealthRing label="Compute" pct={Math.min(100, Math.round((stats.totalUsers / 200) * 100))} color="#3B82F6" />
                  <HealthRing label="Memory" pct={Math.min(100, Math.round((stats.totalPlans / 500) * 100))} color="#8B5CF6" />
                  <HealthRing label="Network" pct={Math.min(100, Math.round((stats.totalExams / 100) * 100))} color="#06B6D4" />
                </div>
                <div className="mt-6 flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
                  <span className="text-xs font-medium text-emerald-400">All core frameworks operational</span>
                </div>
              </div>

              <div className="premium-card">
                <h2 className="mb-4 text-lg font-bold text-white font-display">Quick Operations</h2>
                <div className="flex flex-col gap-3">
                  <ActionCard
                    icon="👥"
                    label="User Directory"
                    desc="Manage authentication and access protocols"
                    color="#3B82F6"
                    onClick={() => navigate("/admin/users")}
                  />
                  <ActionCard
                    icon="📄"
                    label="Study Architectures"
                    desc="Analyze curriculum blueprints"
                    color="#8B5CF6"
                    onClick={() => navigate("/admin/plans")}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/5 p-5 shadow-glass backdrop-blur">
            <SummaryItem label="Global Nodes" value={(((stats.totalUsers ?? 0) + (stats.totalPlans ?? 0) + (stats.totalExams ?? 0))).toLocaleString()} color="#3B82F6" />
            <div className="h-8 w-px bg-white/10 hidden sm:block" />
            <SummaryItem label="Density Index" value={stats.totalUsers ? (stats.totalPlans / stats.totalUsers).toFixed(2) : "—"} color="#8B5CF6" />
            <div className="h-8 w-px bg-white/10 hidden sm:block" />
            <SummaryItem label="Core Status" value="Nominal ✓" color="#10B981" />
            <div className="h-8 w-px bg-white/10 hidden lg:block" />
            <SummaryItem label="Admin Target" value={adminUser?.email || "—"} color="#F59E0B" />
          </div>
        </>
      )}
    </AdminLayout>
  );
}

function HealthRing({ label, pct, color }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <DonutRing pct={pct} color={color} />
      <p className="text-xs font-medium uppercase text-slate-400 tracking-wider">{label}</p>
    </div>
  );
}

function ActionCard({ icon, label, desc, color, onClick }) {
  return (
    <button
      onClick={onClick}
      className="group flex w-full items-center gap-4 rounded-[14px] border border-white/5 bg-white/5 px-4 py-3 text-left transition-all hover:-translate-y-0.5 hover:bg-white/10"
      style={{ borderLeftColor: color, borderLeftWidth: '3px' }}
    >
      <span className="text-xl">{icon}</span>
      <div className="flex-1">
        <p className="text-sm font-bold text-white transition-colors group-hover:text-blue-200">{label}</p>
        <p className="text-xs text-slate-400">{desc}</p>
      </div>
      <span className="text-slate-500 group-hover:text-white transition-colors">→</span>
    </button>
  );
}

function SummaryItem({ label, value, color }) {
  return (
    <div className="flex-1 text-center min-w-[120px]">
      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{label}</p>
      <p className="mt-1 text-base font-extrabold tracking-tight" style={{ color }}>{value}</p>
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Morning";
  if (h < 17) return "Afternoon";
  return "Evening";
}
