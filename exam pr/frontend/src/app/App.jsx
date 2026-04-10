import { Route, Routes } from "react-router-dom";
import AppLayout from "../components/layout/AppLayout";
import ProtectedRoute from "../components/layout/ProtectedRoute";
import CreatePlanPage from "../pages/CreatePlanPage";
import DashboardPage from "../pages/DashboardPage";
import HomePage from "../pages/HomePage";
import LoginPage from "../pages/LoginPage";
import NotFoundPage from "../pages/NotFoundPage";
import ProfilePage from "../pages/ProfilePage";
import ProgressTrackerPage from "../pages/ProgressTrackerPage";
import SignupPage from "../pages/SignupPage";
import StudyPlanPage from "../pages/StudyPlanPage";
import AdminLoginPage from "../pages/admin/AdminLoginPage";
import AdminDashboardPage from "../pages/admin/AdminDashboardPage";
import AdminUsersPage from "../pages/admin/AdminUsersPage";
import AdminExamsPage from "../pages/admin/AdminExamsPage";
import AdminPlansPage from "../pages/admin/AdminPlansPage";

const App = () => (
  <Routes>
    {/* ── Admin routes (no AppLayout wrapper) ── */}
    <Route path="/admin/login" element={<AdminLoginPage />} />
    <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
    <Route path="/admin/users" element={<AdminUsersPage />} />
    <Route path="/admin/exams" element={<AdminExamsPage />} />
    <Route path="/admin/plans" element={<AdminPlansPage />} />

    {/* ── Regular app routes ── */}
    <Route
      path="/*"
      element={
        <AppLayout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />

            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/create-plan" element={<CreatePlanPage />} />
              <Route path="/study-plan" element={<StudyPlanPage />} />
              <Route path="/study-plan/:id" element={<StudyPlanPage />} />
              <Route path="/progress" element={<ProgressTrackerPage />} />
              <Route path="/profile" element={<ProfilePage />} />
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </AppLayout>
      }
    />
  </Routes>
);

export default App;

