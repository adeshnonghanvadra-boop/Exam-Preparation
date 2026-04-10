import { useEffect, useState } from "react";
import axios from "axios";
import AdminLayout from "../../components/admin/AdminLayout";
import { useAdminAuth } from "../../context/AdminAuthContext";
import { useNavigate } from "react-router-dom";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "oldest", label: "Oldest First" },
  { value: "name_asc", label: "Name A → Z" },
  { value: "name_desc", label: "Name Z → A" },
  { value: "plans_desc", label: "Most Plans" },
];

function sortUsers(users, sort) {
  const arr = [...users];
  switch (sort) {
    case "newest": return arr.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    case "oldest": return arr.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    case "name_asc": return arr.sort((a, b) => a.name.localeCompare(b.name));
    case "name_desc": return arr.sort((a, b) => b.name.localeCompare(a.name));
    case "plans_desc": return arr.sort((a, b) => b.planCount - a.planCount);
    default: return arr;
  }
}

export default function AdminUsersPage() {
  const { adminToken } = useAdminAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [search, setSearch] = useState("");
  const [confirmId, setConfirmId] = useState(null);
  const [sort, setSort] = useState("newest");
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!adminToken) { navigate("/admin/login"); return; }
    fetchUsers();
  }, [adminToken]);

  const fetchUsers = () => {
    setLoading(true);
    axios
      .get("http://localhost:5000/api/admin/users", {
        headers: { Authorization: `Bearer ${adminToken}` },
      })
      .then((res) => setUsers(res.data))
      .catch(() => navigate("/admin/login"))
      .finally(() => setLoading(false));
  };

  const showToast = (msg, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3000);
  };

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      await axios.delete(`http://localhost:5000/api/admin/users/${id}`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      setUsers((prev) => prev.filter((u) => u.id !== id));
      showToast("User deleted successfully.", true);
    } catch {
      showToast("Failed to delete user.", false);
    } finally {
      setDeletingId(null);
      setConfirmId(null);
    }
  };

  const filtered = sortUsers(
    users.filter(
      (u) =>
        u.name.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase())
    ),
    sort
  );

  return (
    <AdminLayout activeTab="users">
      <style>{`
        @keyframes fadeUp { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
        @keyframes slideIn { from { opacity:0; transform:translateX(20px); } to { opacity:1; transform:translateX(0); } }
        .user-tr:hover td { background: rgba(255,255,255,0.03); }
        .del-btn:hover { background: rgba(239,68,68,0.2) !important; border-color: rgba(239,68,68,0.4) !important; }
      `}</style>

      {/* Toast */}
      {toast && (
        <div style={{
          position: "fixed", top: "1.5rem", right: "1.5rem", zIndex: 999,
          background: toast.ok ? "rgba(16,185,129,0.15)" : "rgba(239,68,68,0.15)",
          border: `1px solid ${toast.ok ? "rgba(16,185,129,0.3)" : "rgba(239,68,68,0.3)"}`,
          borderRadius: "12px", padding: "0.75rem 1.25rem",
          color: toast.ok ? "#6ee7b7" : "#fca5a5",
          fontSize: "0.875rem", fontWeight: 500,
          backdropFilter: "blur(12px)",
          animation: "slideIn 0.3s ease",
          display: "flex", alignItems: "center", gap: "8px",
        }}>
          <span>{toast.ok ? "✓" : "✕"}</span> {toast.msg}
        </div>
      )}

      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.pageTitle}>Users</h1>
          <p style={styles.pageSubtitle}>
            <span style={{ color: "#818cf8", fontWeight: 700 }}>{users.length}</span> registered users
            {filtered.length !== users.length && ` · ${filtered.length} shown`}
          </p>
        </div>

        <div style={styles.controls}>
          {/* Search */}
          <div style={styles.searchWrap}>
            <svg style={styles.searchIcon} width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              id="user-search"
              type="text"
              placeholder="Search by name or email…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={styles.searchInput}
            />
            {search && (
              <button onClick={() => setSearch("")} style={styles.clearBtn}>✕</button>
            )}
          </div>

          {/* Sort */}
          <select
            id="user-sort"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            style={styles.select}
          >
            {SORT_OPTIONS.map(o => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>

          {/* Refresh */}
          <button
            id="refresh-users-btn"
            onClick={fetchUsers}
            style={styles.refreshBtn}
            title="Refresh"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="23 4 23 10 17 10" />
              <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
            </svg>
          </button>
        </div>
      </div>

      {/* Stats strip */}
      <div style={styles.statsStrip}>
        <StripStat label="Total" value={users.length} color="#6366f1" />
        <StripStat label="With Plans" value={users.filter(u => u.planCount > 0).length} color="#8b5cf6" />
        <StripStat label="No Plans" value={users.filter(u => u.planCount === 0).length} color="#f59e0b" />
        <StripStat label="Total Plans" value={users.reduce((s, u) => s + u.planCount, 0)} color="#06b6d4" />
      </div>

      {/* Table */}
      {loading ? (
        <div style={styles.loading}>
          <div style={styles.spinner} />
          <p style={{ color: "rgba(255,255,255,0.4)", margin: "12px 0 0" }}>Loading users…</p>
        </div>
      ) : filtered.length === 0 ? (
        <div style={styles.empty}>
          <p style={{ fontSize: "2.5rem", margin: 0 }}>🔍</p>
          <p style={{ color: "rgba(255,255,255,0.3)", margin: "8px 0 0", fontSize: "0.9rem" }}>
            {search ? `No users matching "${search}"` : "No users found."}
          </p>
        </div>
      ) : (
        <div style={styles.tableWrap}>
          <table style={styles.table}>
            <thead>
              <tr>
                {["#", "User", "Email", "Plans", "Joined", "Action"].map((h) => (
                  <th key={h} style={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((user, idx) => (
                <tr key={user.id} className="user-tr" style={{ animation: `fadeUp 0.3s ease ${idx * 0.03}s both` }}>
                  <td style={{ ...styles.td, color: "rgba(255,255,255,0.25)", fontSize: "0.78rem", width: "40px" }}>{idx + 1}</td>
                  <td style={styles.td}>
                    <div style={styles.nameCell}>
                      <div style={{ ...styles.avatar, background: AVATAR_COLORS[idx % AVATAR_COLORS.length] }}>
                        {user.name[0]?.toUpperCase()}
                      </div>
                      <span style={styles.nameText}>{user.name}</span>
                    </div>
                  </td>
                  <td style={{ ...styles.td, color: "rgba(255,255,255,0.5)", maxWidth: "200px" }}>
                    <span style={{ display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {user.email}
                    </span>
                  </td>
                  <td style={styles.td}>
                    {user.planCount > 0 ? (
                      <span style={styles.badge}>{user.planCount} plan{user.planCount !== 1 ? "s" : ""}</span>
                    ) : (
                      <span style={styles.badgeEmpty}>None</span>
                    )}
                  </td>
                  <td style={{ ...styles.td, color: "rgba(255,255,255,0.35)", fontSize: "0.8rem" }}>
                    {new Date(user.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                  </td>
                  <td style={styles.td}>
                    {confirmId === user.id ? (
                      <div style={styles.confirmRow}>
                        <span style={{ color: "rgba(255,255,255,0.55)", fontSize: "0.78rem" }}>Sure?</span>
                        <button
                          onClick={() => handleDelete(user.id)}
                          disabled={deletingId === user.id}
                          style={styles.confirmBtn}
                        >
                          {deletingId === user.id ? "…" : "Delete"}
                        </button>
                        <button onClick={() => setConfirmId(null)} style={styles.cancelBtn}>Cancel</button>
                      </div>
                    ) : (
                      <button
                        className="del-btn"
                        onClick={() => setConfirmId(user.id)}
                        style={styles.deleteBtn}
                      >
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                          <path d="M10 11v6M14 11v6" />
                          <path d="M9 6V4h6v2" />
                        </svg>
                        Remove
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Footer */}
      {!loading && filtered.length > 0 && (
        <p style={{ margin: "1rem 0 0", fontSize: "0.78rem", color: "rgba(255,255,255,0.25)", textAlign: "right" }}>
          Showing {filtered.length} of {users.length} users
        </p>
      )}
    </AdminLayout>
  );
}

function StripStat({ label, value, color }) {
  return (
    <div style={{ textAlign: "center", flex: 1 }}>
      <p style={{ margin: 0, fontSize: "1.5rem", fontWeight: 800, color }}>{value}</p>
      <p style={{ margin: "2px 0 0", fontSize: "0.72rem", color: "rgba(255,255,255,0.35)", textTransform: "uppercase", letterSpacing: "0.5px" }}>{label}</p>
    </div>
  );
}

const AVATAR_COLORS = [
  "linear-gradient(135deg,#6366f1,#8b5cf6)",
  "linear-gradient(135deg,#06b6d4,#3b82f6)",
  "linear-gradient(135deg,#f59e0b,#ef4444)",
  "linear-gradient(135deg,#10b981,#06b6d4)",
  "linear-gradient(135deg,#ec4899,#8b5cf6)",
];

const styles = {
  header: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: "1rem",
    marginBottom: "1.5rem",
  },
  pageTitle: { margin: 0, fontSize: "2rem", fontWeight: 800, color: "white", letterSpacing: "-0.5px" },
  pageSubtitle: { margin: "4px 0 0", color: "rgba(255,255,255,0.4)", fontSize: "0.875rem" },

  controls: { display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" },

  searchWrap: { position: "relative", display: "flex", alignItems: "center" },
  searchIcon: { position: "absolute", left: "12px", color: "rgba(255,255,255,0.35)", pointerEvents: "none" },
  searchInput: {
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "10px",
    color: "white",
    fontSize: "0.85rem",
    padding: "0.6rem 2.5rem 0.6rem 2.25rem",
    outline: "none",
    width: "240px",
    transition: "border-color 0.2s",
  },
  clearBtn: {
    position: "absolute",
    right: "10px",
    background: "none",
    border: "none",
    color: "rgba(255,255,255,0.35)",
    cursor: "pointer",
    fontSize: "0.75rem",
    padding: 0,
  },
  select: {
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "10px",
    color: "rgba(255,255,255,0.8)",
    fontSize: "0.82rem",
    padding: "0.6rem 0.85rem",
    outline: "none",
    cursor: "pointer",
  },
  refreshBtn: {
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "10px",
    color: "rgba(255,255,255,0.6)",
    cursor: "pointer",
    padding: "0.6rem 0.75rem",
    display: "flex",
    alignItems: "center",
    transition: "background 0.2s",
  },

  statsStrip: {
    display: "flex",
    background: "rgba(255,255,255,0.03)",
    border: "1px solid rgba(255,255,255,0.06)",
    borderRadius: "12px",
    padding: "0.9rem 1.5rem",
    marginBottom: "1.25rem",
    gap: 0,
  },

  loading: { display: "flex", flexDirection: "column", alignItems: "center", gap: "0", marginTop: "4rem" },
  spinner: {
    width: "36px", height: "36px",
    border: "3px solid rgba(255,255,255,0.08)",
    borderTop: "3px solid #6366f1",
    borderRadius: "50%",
    animation: "spin 0.8s linear infinite",
  },
  empty: { textAlign: "center", padding: "4rem", animation: "fadeUp 0.4s ease" },

  tableWrap: {
    background: "rgba(255,255,255,0.02)",
    border: "1px solid rgba(255,255,255,0.07)",
    borderRadius: "16px",
    overflow: "hidden",
    animation: "fadeUp 0.35s ease",
  },
  table: { width: "100%", borderCollapse: "collapse" },
  th: {
    padding: "0.85rem 1.1rem",
    textAlign: "left",
    fontSize: "0.72rem",
    fontWeight: 700,
    color: "rgba(255,255,255,0.35)",
    textTransform: "uppercase",
    letterSpacing: "0.6px",
    borderBottom: "1px solid rgba(255,255,255,0.06)",
    background: "rgba(255,255,255,0.02)",
  },
  td: { padding: "0.85rem 1.1rem", fontSize: "0.875rem", color: "rgba(255,255,255,0.85)", verticalAlign: "middle", borderBottom: "1px solid rgba(255,255,255,0.04)" },
  nameCell: { display: "flex", alignItems: "center", gap: "0.65rem" },
  avatar: {
    width: "34px", height: "34px",
    borderRadius: "50%",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: "0.82rem", fontWeight: 700, flexShrink: 0,
  },
  nameText: { fontWeight: 600 },
  badge: {
    background: "rgba(99,102,241,0.15)",
    border: "1px solid rgba(99,102,241,0.3)",
    borderRadius: "6px",
    color: "#a5b4fc",
    fontSize: "0.75rem",
    fontWeight: 600,
    padding: "2px 10px",
    display: "inline-block",
  },
  badgeEmpty: {
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: "6px",
    color: "rgba(255,255,255,0.3)",
    fontSize: "0.75rem",
    fontWeight: 500,
    padding: "2px 10px",
    display: "inline-block",
  },
  deleteBtn: {
    display: "flex",
    alignItems: "center",
    gap: "5px",
    background: "rgba(239,68,68,0.08)",
    border: "1px solid rgba(239,68,68,0.2)",
    borderRadius: "7px",
    color: "#fca5a5",
    cursor: "pointer",
    fontSize: "0.78rem",
    fontWeight: 500,
    padding: "0.4rem 0.75rem",
    transition: "background 0.2s, border-color 0.2s",
  },
  confirmRow: { display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" },
  confirmBtn: {
    background: "rgba(239,68,68,0.75)",
    border: "none",
    borderRadius: "7px",
    color: "white",
    cursor: "pointer",
    fontSize: "0.78rem",
    fontWeight: 600,
    padding: "0.38rem 0.75rem",
  },
  cancelBtn: {
    background: "rgba(255,255,255,0.07)",
    border: "none",
    borderRadius: "7px",
    color: "rgba(255,255,255,0.55)",
    cursor: "pointer",
    fontSize: "0.78rem",
    padding: "0.38rem 0.65rem",
  },
};
