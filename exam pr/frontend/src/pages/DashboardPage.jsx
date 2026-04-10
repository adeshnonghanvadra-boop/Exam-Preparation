import { BookCopy, BookOpen, CheckCircle2, Clock3 } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../api/client";
import EmptyState from "../components/ui/EmptyState";
import Loader from "../components/ui/Loader";
import ProgressBar from "../components/ui/ProgressBar";
import useApi from "../hooks/useApi";
import { formatDate } from "../lib/utils";

const DashboardPage = () => {
  const { data, loading } = useApi(async () => {
    const response = await api.get("/exams/dashboard");
    return response.data;
  }, []);

  if (loading) {
    return <Loader label="Loading your dashboard..." />;
  }

  if (!data?.exam) {
    return (
      <EmptyState
        title="No study plan yet"
        description="Create your first SmartPrep plan to start tracking daily study tasks and revision sessions."
        action={
          <Link to="/create-plan" className="btn-primary">
            Create Plan
          </Link>
        }
      />
    );
  }

  const cards = [
    { label: "Total Subjects", value: data.summary.totalSubjects, icon: BookOpen },
    { label: "Total Topics", value: data.summary.totalTopics, icon: BookCopy },
    { label: "Completed Tasks", value: data.summary.completedTasks, icon: CheckCircle2 },
    { label: "Pending Tasks", value: data.summary.pendingTasks, icon: Clock3 }
  ];

  return (
    <div className="space-y-8">
      <section className="card overflow-hidden bg-gradient-to-br from-cyan-500 via-sky-500 to-emerald-500 text-white">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-cyan-50">Welcome back</p>
            <h1 className="mt-4 font-display text-4xl font-bold">{data.userName}</h1>
            <p className="mt-3 max-w-2xl text-cyan-50">
              Your plan for <span className="font-semibold">{data.exam.name}</span> is active. Keep steady progress and save the last days for confident revision.
            </p>
          </div>
          <div className="rounded-[2rem] border border-white/20 bg-white/10 p-6 backdrop-blur">
            <p className="text-sm text-cyan-50">Exam countdown</p>
            <p className="mt-3 font-display text-5xl font-bold">{data.examCountdown}</p>
            <p className="mt-2 text-cyan-50">days left until {formatDate(data.exam.examDate)}</p>
          </div>
        </div>
      </section>

      <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">{card.label}</p>
                <p className="mt-3 font-display text-3xl font-bold">{card.value}</p>
              </div>
              <div className="rounded-2xl bg-cyan-100 p-3 text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-200">
                <card.icon size={22} />
              </div>
            </div>
          </div>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-[1fr_0.95fr]">
        <div className="card">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-semibold">Today&apos;s Study Tasks</h2>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Stay focused on today before worrying about the full plan.</p>
            </div>
            <Link to="/study-plan" className="btn-secondary">
              Open Plan
            </Link>
          </div>

          <div className="mt-5 space-y-3">
            {data.todayTasks?.tasks?.length ? (
              data.todayTasks.tasks.map((task, index) => (
                <div key={`${task.topic}-${index}`} className="rounded-2xl border border-slate-200/70 p-4 dark:border-slate-800">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-medium">{task.subjectName}</p>
                      <p className="text-sm text-slate-600 dark:text-slate-300">{task.topic}</p>
                    </div>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs dark:bg-slate-800">{task.estimatedHours} hrs</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="rounded-2xl bg-slate-100 p-4 text-sm text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                No tasks for today yet. A fresh day will appear when your plan starts.
              </p>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="card">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-semibold">Overall Progress</h2>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-200">
                {data.progress}%
              </span>
            </div>
            <div className="mt-5">
              <ProgressBar value={data.progress} color="bg-emerald-500" />
            </div>
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">Daily streak: {data.streak} day(s)</p>
          </div>

          <div className="card">
            <h2 className="font-display text-2xl font-semibold">Subject-wise Progress</h2>
            <div className="mt-5 space-y-4">
              {data.subjectProgress.map((subject) => (
                <div key={subject.id}>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span>{subject.name}</span>
                    <span>{subject.progress}%</span>
                  </div>
                  <ProgressBar value={subject.progress} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default DashboardPage;
