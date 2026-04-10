import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import api from "../api/client";
import SubjectEditor from "../components/planner/SubjectEditor";

const initialSubjects = [{ name: "", topics: [{ title: "", estimatedHours: 1, isWeak: false }] }];

const CreatePlanPage = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    examName: "",
    examDate: "",
    dailyStudyHours: 3,
    revisionDays: 3,
    notes: ""
  });
  const [subjects, setSubjects] = useState(initialSubjects);
  const [loading, setLoading] = useState(false);

  const weakTopics = useMemo(
    () =>
      subjects.flatMap((subject) =>
        subject.topics.filter((topic) => topic.isWeak && topic.title.trim()).map((topic) => topic.title.trim())
      ),
    [subjects]
  );

  const handleSubmit = async (event) => {
    event.preventDefault();

    const cleanedSubjects = subjects
      .filter((subject) => subject.name.trim())
      .map((subject) => ({
        ...subject,
        name: subject.name.trim(),
        topics: subject.topics.filter((topic) => topic.title.trim()).map((topic) => ({ ...topic, title: topic.title.trim() }))
      }))
      .filter((subject) => subject.topics.length);

    if (!cleanedSubjects.length) {
      toast.error("Add at least one subject with one topic");
      return;
    }

    try {
      setLoading(true);
      const { data } = await api.post("/exams", {
        ...form,
        subjects: cleanedSubjects,
        weakTopics
      });
      toast.success("Study plan generated successfully");
      navigate(`/study-plan/${data.studyPlan._id}`);
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not create plan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_0.8fr]">
      <form className="card space-y-6" onSubmit={handleSubmit}>
        <div>
          <h1 className="font-display text-3xl font-bold">Create a Smart Study Plan</h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Add your exam, study hours, subjects, and weak topics. SmartPrep will generate a balanced day-wise schedule.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <input className="input" placeholder="Exam name" value={form.examName} onChange={(e) => setForm({ ...form, examName: e.target.value })} required />
          <input className="input" type="date" value={form.examDate} onChange={(e) => setForm({ ...form, examDate: e.target.value })} required />
          <input className="input" type="number" min="1" max="12" value={form.dailyStudyHours} onChange={(e) => setForm({ ...form, dailyStudyHours: Number(e.target.value) })} required />
          <input className="input" type="number" min="1" max="10" value={form.revisionDays} onChange={(e) => setForm({ ...form, revisionDays: Number(e.target.value) })} required />
        </div>

        <textarea className="input min-h-28" placeholder="Optional notes or goals" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />

        <SubjectEditor subjects={subjects} setSubjects={setSubjects} />

        <button className="btn-primary w-full" disabled={loading}>
          {loading ? "Generating plan..." : "Generate Study Plan"}
        </button>
      </form>

      <div className="space-y-6">
        <div className="card bg-gradient-to-br from-slate-900 to-cyan-950 text-white dark:from-slate-900 dark:to-cyan-900">
          <h2 className="font-display text-2xl font-semibold">Planner Preview</h2>
          <div className="mt-5 space-y-4 text-sm text-slate-200">
            <p>Exam: {form.examName || "Your upcoming exam"}</p>
            <p>Daily study time: {form.dailyStudyHours} hours</p>
            <p>Revision days reserved: {form.revisionDays}</p>
            <p>Weak topics marked: {weakTopics.length}</p>
          </div>
        </div>

        <div className="card">
          <h2 className="font-display text-2xl font-semibold">How SmartPrep balances your plan</h2>
          <ul className="mt-5 space-y-3 text-sm text-slate-600 dark:text-slate-300">
            <li>Weak topics automatically receive extra weight while generating the schedule.</li>
            <li>Final days are reserved for revision and recap sessions.</li>
            <li>Topics are spread across days based on your available study hours.</li>
            <li>Missed tasks can be carried forward from the study plan page.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default CreatePlanPage;
