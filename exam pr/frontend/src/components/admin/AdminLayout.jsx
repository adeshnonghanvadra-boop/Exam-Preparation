import { useNavigate, useLocation } from "react-router-dom";
import { useAdminAuth } from "../../context/AdminAuthContext";
import { useState } from "react";

const NAV_ITEMS = [
  {
    id: "dashboard",
    label: "Dashboard",
    path: "/admin/dashboard",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
        <rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" />
      </svg>
    ),
  },
  {
    id: "users",
    label: "Users",
    path: "/admin/users",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    id: "exams",
    label: "Exams",
    path: "/admin/exams",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
        <line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </svg>
    ),
  },
  {
    id: "plans",
    label: "Study Plans",
    path: "/admin/plans",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
      </svg>
    ),
  },
];

export default function AdminLayout({ children, activeTab }) {
  const { adminUser, adminLogout } = useAdminAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    adminLogout();
    navigate("/admin/login");
  };

  return (
    <div style={styles.shell}>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          style={styles.overlay}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside style={{ ...styles.sidebar, ...(sidebarOpen ? styles.sidebarVisible : {}) }}>
        {/* Brand */}
        <div style={styles.sidebarTop}>
          <div style={styles.brand}>
            <div style={styles.logoCircle}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </div>
            <div>
              <p style={styles.brandName}>SmartPrep</p>
              <p style={styles.adminBadge}>Admin Panel</p>
            </div>
          </div>

          {/* Divider */}
          <div style={styles.divider} />

          {/* Nav */}
          <nav style={styles.nav}>
            <p style={styles.navLabel}>MENU</p>
            {NAV_ITEMS.map((item) => (
              <NavItem
                key={item.id}
                label={item.label}
                active={activeTab === item.id}
                onClick={() => { navigate(item.path); setSidebarOpen(false); }}
                icon={item.icon}
              />
            ))}
          </nav>
        </div>

        {/* Bottom */}
        <div style={styles.sidebarBottom}>
          <div style={styles.divider} />
          <div style={styles.userCard}>
            <div style={styles.avatarLg}>{adminUser?.name?.[0]?.toUpperCase() || "A"}</div>
            <div style={styles.userMeta}>
              <p style={styles.userName}>{adminUser?.name || "Admin"}</p>
              <p style={styles.userEmail}>{adminUser?.email || ""}</p>
            </div>
          </div>
          <button
            id="admin-logout-btn"
            onClick={handleLogout}
            style={styles.logoutBtn}
            onMouseEnter={e => e.currentTarget.style.background = "rgba(239,68,68,0.2)"}
            onMouseLeave={e => e.currentTarget.style.background = "rgba(239,68,68,0.08)"}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div style={styles.mainWrapper}>
        {/* Top bar */}
        <header style={styles.topbar}>
          <button
            style={styles.hamburger}
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>

          <div style={styles.topbarRight}>
            <div style={styles.onlinePill}>
              <span style={styles.greenDot} />
              System Online
            </div>
            <div style={styles.topbarAvatar}>{adminUser?.name?.[0]?.toUpperCase() || "A"}</div>
          </div>
        </header>

        {/* Content */}
        <main style={styles.main}>{children}</main>
      </div>
    </div>
  );
}

function NavItem({ label, active, onClick, icon }) {
  return (
    <button
      onClick={onClick}
      style={active ? { ...navStyles.item, ...navStyles.active } : navStyles.item}
      onMouseEnter={e => { if (!active) e.currentTarget.style.background = "rgba(255,255,255,0.06)"; }}
      onMouseLeave={e => { if (!active) e.currentTarget.style.background = "transparent"; }}
    >
      {active && <span style={navStyles.activeBar} />}
      <span style={{ opacity: active ? 1 : 0.55, transition: "opacity 0.2s" }}>{icon}</span>
      <span>{label}</span>
    </button>
  );
}

const styles = {
  shell: {
    display: "flex",
    minHeight: "100vh",
    background: "linear-gradient(160deg, #07071a 0%, #0d0d24 100%)",
    fontFamily: "'Inter', 'Segoe UI', sans-serif",
    color: "white",
    position: "relative",
  },
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.6)",
    zIndex: 40,
  },
  sidebar: {
    width: "256px",
    minHeight: "100vh",
    background: "rgba(255,255,255,0.03)",
    borderRight: "1px solid rgba(255,255,255,0.06)",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    padding: "1.5rem 1rem",
    flexShrink: 0,
    position: "sticky",
    top: 0,
    height: "100vh",
    overflowY: "auto",
    transition: "transform 0.3s ease",
    zIndex: 50,
    "@media (max-width: 768px)": {
      position: "fixed",
      transform: "translateX(-100%)",
    },
  },
  sidebarVisible: {
    transform: "translateX(0)",
  },
  sidebarTop: { display: "flex", flexDirection: "column", gap: "1.5rem" },
  brand: { display: "flex", alignItems: "center", gap: "10px", padding: "0 0.25rem" },
  logoCircle: {
    width: "40px",
    height: "40px",
    borderRadius: "10px",
    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    boxShadow: "0 4px 14px rgba(99,102,241,0.4)",
  },
  brandName: { margin: 0, fontSize: "0.95rem", fontWeight: 700, color: "white" },
  adminBadge: {
    margin: 0,
    fontSize: "0.65rem",
    color: "#818cf8",
    fontWeight: 600,
    letterSpacing: "0.8px",
    textTransform: "uppercase",
  },
  divider: { height: "1px", background: "rgba(255,255,255,0.06)", margin: "0 -1rem" },
  nav: { display: "flex", flexDirection: "column", gap: "2px" },
  navLabel: {
    margin: "0 0 6px 0.25rem",
    fontSize: "0.65rem",
    fontWeight: 700,
    color: "rgba(255,255,255,0.25)",
    letterSpacing: "1px",
    textTransform: "uppercase",
  },
  sidebarBottom: { display: "flex", flexDirection: "column", gap: "0.75rem" },
  userCard: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "0.75rem",
    background: "rgba(99,102,241,0.08)",
    border: "1px solid rgba(99,102,241,0.15)",
    borderRadius: "10px",
  },
  avatarLg: {
    width: "36px",
    height: "36px",
    borderRadius: "50%",
    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "0.85rem",
    fontWeight: 700,
    flexShrink: 0,
    boxShadow: "0 2px 8px rgba(99,102,241,0.4)",
  },
  userMeta: { overflow: "hidden" },
  userName: { margin: 0, fontSize: "0.85rem", fontWeight: 600, color: "white" },
  userEmail: {
    margin: 0,
    fontSize: "0.7rem",
    color: "rgba(255,255,255,0.4)",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    maxWidth: "145px",
  },
  logoutBtn: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    background: "rgba(239,68,68,0.08)",
    border: "1px solid rgba(239,68,68,0.18)",
    borderRadius: "8px",
    color: "#fca5a5",
    cursor: "pointer",
    fontSize: "0.84rem",
    fontWeight: 500,
    padding: "0.6rem 0.75rem",
    width: "100%",
    transition: "background 0.2s",
  },
  mainWrapper: { flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" },
  topbar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0.75rem 2rem",
    background: "rgba(255,255,255,0.02)",
    borderBottom: "1px solid rgba(255,255,255,0.05)",
    position: "sticky",
    top: 0,
    zIndex: 30,
    backdropFilter: "blur(12px)",
  },
  hamburger: {
    background: "transparent",
    border: "none",
    color: "rgba(255,255,255,0.6)",
    cursor: "pointer",
    padding: "4px",
    display: "flex",
    alignItems: "center",
    borderRadius: "6px",
  },
  topbarRight: { display: "flex", alignItems: "center", gap: "12px" },
  onlinePill: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    background: "rgba(16,185,129,0.1)",
    border: "1px solid rgba(16,185,129,0.2)",
    borderRadius: "20px",
    color: "#6ee7b7",
    fontSize: "0.75rem",
    fontWeight: 500,
    padding: "4px 12px",
  },
  greenDot: {
    width: "7px",
    height: "7px",
    borderRadius: "50%",
    background: "#10b981",
    boxShadow: "0 0 6px #10b981",
  },
  topbarAvatar: {
    width: "32px",
    height: "32px",
    borderRadius: "50%",
    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "0.8rem",
    fontWeight: 700,
    cursor: "pointer",
  },
  main: {
    flex: 1,
    overflowY: "auto",
    padding: "2rem",
  },
};

const navStyles = {
  item: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    background: "transparent",
    border: "none",
    borderRadius: "8px",
    color: "rgba(255,255,255,0.65)",
    cursor: "pointer",
    fontSize: "0.875rem",
    fontWeight: 500,
    padding: "0.65rem 0.75rem",
    textAlign: "left",
    transition: "background 0.2s, color 0.2s",
    width: "100%",
    position: "relative",
  },
  active: {
    background: "rgba(99,102,241,0.14)",
    color: "white",
    fontWeight: 600,
    border: "1px solid rgba(99,102,241,0.2)",
  },
  activeBar: {
    position: "absolute",
    left: "-1rem",
    top: "50%",
    transform: "translateY(-50%)",
    width: "3px",
    height: "60%",
    background: "linear-gradient(180deg, #6366f1, #8b5cf6)",
    borderRadius: "0 2px 2px 0",
  },
};
