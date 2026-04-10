import api from "../api/client";
import Loader from "../components/ui/Loader";
import ProgressBar from "../components/ui/ProgressBar";
import useApi from "../hooks/useApi";
import { calculateTaskCompletion } from "../lib/utils";

const ProgressTrackerPage = () => {
  const { data, loading } = useApi(async () => {
    const response = await api.get("/exams/plans");
    if (!response.data.length) {
      return null;
    }

    const details = await api.get(`/exams/plans/${response.data[0]._id}`);
    return details.data;
  }, []);

  if (loading) {
    return <Loader label="Loading progress..." />;
  }

  if (!data) {
    return <div className="card text-sm text-slate-500 dark:text-slate-400">Create a study plan to start tracking progress.</div>;
  }

  const completedDays = data.dailyTasks.filter((day) => day.tasks.length && day.tasks.every((task) => task.completed)).length;
  const pendingDays = data.dailyTasks.length - completedDays;
  const completion = calculateTaskCompletion(data.dailyTasks);

  return (
    <div className="space-y-8">
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <div className="card"><p className="text-sm text-slate-500 dark:text-slate-400">Completed Days</p><p className="mt-3 font-display text-3xl font-bold">{completedDays}</p></div>
        <div className="card"><p className="text-sm text-slate-500 dark:text-slate-400">Pending Days</p><p className="mt-3 font-display text-3xl font-bold">{pendingDays}</p></div>
        <div className="card"><p className="text-sm text-slate-500 dark:text-slate-400">Syllabus Completed</p><p className="mt-3 font-display text-3xl font-bold">{completion}%</p></div>
        <div className="card"><p className="text-sm text-slate-500 dark:text-slate-400">Current Streak</p><p className="mt-3 font-display text-3xl font-bold">{data.plan.streak}</p></div>
      </div>

      <div className="card">
        <h1 className="font-display text-3xl font-bold">Subject-wise Progress</h1>
        <div className="mt-6 space-y-5">
          {data.subjects.map((subject) => (
            <div key={subject._id}>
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
  );
};

export default ProgressTrackerPage;
