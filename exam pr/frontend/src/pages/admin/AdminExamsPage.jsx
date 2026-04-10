import AdminLayout from "../../components/admin/AdminLayout";
import { useAdminAuth } from "../../context/AdminAuthContext";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";

export default function AdminExamsPage() {
  const { adminToken } = useAdminAuth();
  const navigate = useNavigate();
  useEffect(() => { if (!adminToken) navigate("/admin/login"); }, [adminToken]);

  return (
    <AdminLayout activeTab="exams">
      <h1 style={{ margin: "0 0 0.5rem", fontSize: "2rem", fontWeight: 800, color: "white" }}>Exams</h1>
      <p style={{ color: "rgba(255,255,255,0.4)", margin: "0 0 2rem" }}>Browse and inspect exam configurations</p>
      <div style={card}>
        <p style={{ margin: 0, fontSize: "3rem" }}>📅</p>
        <p style={{ margin: "0.5rem 0 0", color: "rgba(255,255,255,0.35)", fontSize: "0.9rem" }}>
          Exam management coming soon. Use the API to inspect exams for now.
        </p>
      </div>
    </AdminLayout>
  );
}

const card = {
  background: "rgba(255,255,255,0.03)",
  border: "1px solid rgba(255,255,255,0.07)",
  borderRadius: "16px",
  padding: "3rem",
  textAlign: "center",
};
