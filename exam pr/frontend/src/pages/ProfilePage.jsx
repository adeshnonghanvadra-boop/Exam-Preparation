import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { formatDate } from "../lib/utils";

const ProfilePage = () => {
  const { user, refreshUser, setUser } = useAuth();
  const { setTheme } = useTheme();
  const [form, setForm] = useState({ name: "", password: "", themePreference: "light" });
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({ name: user.name || "", password: "", themePreference: user.themePreference || "light" });
    }

    const loadPlans = async () => {
      const response = await api.get("/users/plans");
      setPlans(response.data);
    };

    loadPlans().catch(() => {});
  }, [user]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setLoading(true);
      const { data } = await api.put("/users/profile", form);
      setUser((current) => ({ ...current, ...data }));
      setTheme(data.themePreference);
      await refreshUser();
      setForm((current) => ({ ...current, password: "" }));
      toast.success("Profile updated");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not update profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-8 xl:grid-cols-[0.9fr_1.1fr]">
      <form className="card space-y-4" onSubmit={handleSubmit}>
        <h1 className="font-display text-3xl font-bold">Profile</h1>
        <input className="input" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input className="input" value={user?.email || ""} disabled />
        <input className="input" type="password" minLength="6" placeholder="New password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <select className="input" value={form.themePreference} onChange={(e) => setForm({ ...form, themePreference: e.target.value })}>
          <option value="light">Light mode</option>
          <option value="dark">Dark mode</option>
        </select>
        <button className="btn-primary w-full" disabled={loading}>
          {loading ? "Saving..." : "Update Profile"}
        </button>
      </form>

      <div className="card">
        <h2 className="font-display text-2xl font-semibold">Saved Study Plans</h2>
        <div className="mt-5 space-y-3">
          {plans.length ? (
            plans.map((plan) => (
              <div key={plan._id} className="rounded-2xl border border-slate-200/70 p-4 dark:border-slate-800">
                <p className="font-medium">{plan.title}</p>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{plan.exam?.name} • Exam on {formatDate(plan.exam?.examDate)}</p>
              </div>
            ))
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">No plans saved yet.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
