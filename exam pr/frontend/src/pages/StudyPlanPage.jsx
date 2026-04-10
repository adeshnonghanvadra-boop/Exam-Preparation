import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/client";
import PlanDayCard from "../components/planner/PlanDayCard";
import SubjectEditor from "../components/planner/SubjectEditor";
import EmptyState from "../components/ui/EmptyState";
import Loader from "../components/ui/Loader";
import ProgressBar from "../components/ui/ProgressBar";
import { formatDate } from "../lib/utils";

const StudyPlanPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [examForm, setExamForm] = useState(null);
  const [subjects, setSubjects] = useState([]);

  const fetchPlan = async (targetId) => {
    const endpoint = targetId ? `/exams/plans/${targetId}` : "/exams/plans";
    const response = await api.get(endpoint);

    if (targetId) {
      return response.data;
    }

    const [latestPlan] = response.data;
    return latestPlan ? (await api.get(`/exams/plans/${latestPlan._id}`)).data : null;
  };

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const planData = await fetchPlan(id);
        setData(planData);
        setExamForm(
          planData
            ? {
                examName: planData.plan.exam.name,
                examDate: planData.plan.exam.examDate.slice(0, 10),
                dailyStudyHours: planData.plan.exam.dailyStudyHours,
                revisionDays: planData.plan.exam.revisionDays,
                notes: planData.plan.exam.notes || ""
              }
            : null
        );
        setSubjects(
          planData?.subjects?.map((subject) => ({
            name: subject.name,
            color: subject.color,
            topics: subject.topics.map((topic) => ({
              title: topic.title,
              estimatedHours: topic.estimatedHours,
              isWeak: topic.isWeak
            }))
          })) || []
        );
      } catch (error) {
        toast.error(error.response?.data?.message || "Unable to load plan");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [id]);

  const refresh = async () => {
    const latest = await fetchPlan(id || data?.plan?._id);
    setData(latest);
    return latest;
  };

  const handleToggleTask = async (taskId, itemIndex, completed) => {
    try {
      await api.patch(`/tasks/${taskId}`, { itemIndex, completed });
      await refresh();
      toast.success("Task updated");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not update task");
    }
  };

  const handleReschedule = async (taskId) => {
    try {
      await api.post(`/tasks/${taskId}/reschedule`);
      await refresh();
      toast.success("Missed tasks moved forward");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not reschedule tasks");
    }
  };

  const handleUpdateExam = async (event) => {
    event.preventDefault();

    try {
      await api.put(`/exams/plans/${data.plan._id}/exam`, examForm);
      await api.post(`/exams/plans/${data.plan._id}/regenerate`);
      await refresh();
      toast.success("Plan updated and regenerated");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not update plan");
    }
  };

  const handleSaveSubjects = async () => {
    try {
      await api.put(`/exams/plans/${data.plan._id}/subjects`, { subjects });
      await api.post(`/exams/plans/${data.plan._id}/regenerate`);
      await refresh();
      toast.success("Subjects updated");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not update subjects");
    }
  };

  if (loading) {
    return <Loader label="Loading study plan..." />;
  }

  if (!data?.plan) {
    return (
      <EmptyState
        title="No plan available"
        description="Create a plan first, then come back to track daily study sessions."
        action={
          <button className="btn-primary" onClick={() => navigate("/create-plan")}>
            Create Plan
          </button>
        }
      />
    );
  }

  return (
    <div className="space-y-8">
      <section className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
        <div className="card">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">Current plan</p>
              <h1 className="font-display text-3xl font-bold">{data.plan.title}</h1>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Exam on {formatDate(data.plan.exam.examDate)}</p>
            </div>
            <button className="btn-primary" onClick={async () => {
              await api.post(`/exams/plans/${data.plan._id}/regenerate`);
              await refresh();
              toast.success("Plan regenerated");
            }}>
              Regenerate Plan
            </button>
          </div>

          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between text-sm">
              <span>Completion</span>
              <span>{data.plan.progress}%</span>
            </div>
            <ProgressBar value={data.plan.progress} color="bg-emerald-500" />
          </div>
        </div>

        <form className="card space-y-4" onSubmit={handleUpdateExam}>
          <h2 className="font-display text-2xl font-semibold">Edit Exam Details</h2>
          <input className="input" placeholder="Exam name" value={examForm.examName} onChange={(e) => setExamForm({ ...examForm, examName: e.target.value })} />
          <input className="input" type="date" value={examForm.examDate} onChange={(e) => setExamForm({ ...examForm, examDate: e.target.value })} />
          <div className="grid gap-4 md:grid-cols-2">
            <input className="input" type="number" min="1" value={examForm.dailyStudyHours} onChange={(e) => setExamForm({ ...examForm, dailyStudyHours: Number(e.target.value) })} />
            <input className="input" type="number" min="1" value={examForm.revisionDays} onChange={(e) => setExamForm({ ...examForm, revisionDays: Number(e.target.value) })} />
          </div>
          <textarea className="input min-h-24" placeholder="Notes" value={examForm.notes} onChange={(e) => setExamForm({ ...examForm, notes: e.target.value })} />
          <button className="btn-secondary w-full">Save and Regenerate</button>
        </form>
      </section>

      <section className="card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-semibold">Edit Subjects and Topics</h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Add or remove subjects, refine topics, then regenerate the full schedule.</p>
          </div>
          <button className="btn-secondary" onClick={handleSaveSubjects}>
            Save Subjects
          </button>
        </div>
        <div className="mt-6">
          <SubjectEditor subjects={subjects} setSubjects={setSubjects} />
        </div>
      </section>

      <section className="card">
        <h2 className="font-display text-2xl font-semibold">Revision Summary</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {data.plan.revisionSummary.map((item) => (
            <div key={item} className="rounded-2xl bg-slate-100 p-4 text-sm dark:bg-slate-800">
              {item}
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-5">
        {data.dailyTasks.map((day) => (
          <PlanDayCard key={day._id} day={day} onToggleTask={handleToggleTask} onReschedule={handleReschedule} />
        ))}
      </section>
    </div>
  );
};

export default StudyPlanPage;
