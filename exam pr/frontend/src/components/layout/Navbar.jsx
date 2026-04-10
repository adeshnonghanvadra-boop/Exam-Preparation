import { BookOpenCheck, LogOut, Moon, Sun } from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";

const navItems = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/create-plan", label: "Create Plan" },
  { to: "/progress", label: "Progress" },
  { to: "/profile", label: "Profile" }
];

const Navbar = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
        <Link to={user ? "/dashboard" : "/"} className="flex items-center gap-3">
          <div className="rounded-2xl bg-cyan-500 p-2 text-white shadow-glow">
            <BookOpenCheck size={20} />
          </div>
          <div>
            <p className="font-display text-lg font-bold">SmartPrep</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Smart study planner</p>
          </div>
        </Link>

        <div className="flex items-center gap-3">
          {user ? (
            <nav className="hidden items-center gap-1 rounded-full border border-slate-200 bg-white/70 p-1 md:flex dark:border-slate-800 dark:bg-slate-900/70">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `rounded-full px-4 py-2 text-sm transition ${isActive ? "bg-slate-900 text-white dark:bg-cyan-500" : "text-slate-600 hover:text-cyan-600 dark:text-slate-300"}`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          ) : null}

          <button className="btn-secondary !rounded-full !px-3" onClick={toggleTheme}>
            {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
          </button>

          {user ? (
            <button
              className="btn-secondary !rounded-full !px-3"
              onClick={() => {
                logout();
                navigate("/login");
              }}
            >
              <LogOut size={18} />
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/admin/login" title="Admin Portal" className="btn-secondary !rounded-full !px-3 text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </Link>
              <Link to="/login" className="btn-primary hidden sm:inline-flex">
                Login
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
