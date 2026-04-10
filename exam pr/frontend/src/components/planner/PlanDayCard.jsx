import { Clock3, RotateCcw } from "lucide-react";
import { formatDate, getTaskTypeLabel } from "../../lib/utils";

const badgeStyles = {
  study: "bg-cyan-100 text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-200",
  revision: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-200",
  "weak-revision": "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-200",
  "carry-forward": "bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-200"
};

const PlanDayCard = ({ day, onToggleTask, onReschedule }) => (
  <div className="card">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <p className="text-sm text-slate-500 dark:text-slate-400">{formatDate(day.date)}</p>
        <h3 className="font-display text-xl font-semibold">
          {day.isRevisionDay ? "Revision Focus" : "Study Schedule"}
        </h3>
      </div>
      <div className="flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-sm dark:bg-slate-800">
        <Clock3 size={16} />
        {day.estimatedHours} hrs
      </div>
    </div>

    <div className="mt-5 space-y-3">
      {day.tasks.map((task, index) => (
        <div key={`${task.topic}-${index}`} className="rounded-2xl border border-slate-200/70 p-4 dark:border-slate-800">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium">{task.subjectName}</span>
                <span className={`rounded-full px-3 py-1 text-xs font-medium ${badgeStyles[task.type]}`}>{getTaskTypeLabel(task.type)}</span>
                {task.isWeak ? (
                  <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-700 dark:bg-amber-950/40 dark:text-amber-200">
                    Weak Topic
                  </span>
                ) : null}
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300">{task.topic}</p>
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={task.completed} onChange={(event) => onToggleTask(day._id, index, event.target.checked)} />
              Done
            </label>
          </div>
        </div>
      ))}
    </div>

    {!day.isRevisionDay ? (
      <button className="btn-secondary mt-5" onClick={() => onReschedule(day._id)}>
        <RotateCcw size={16} className="mr-2" />
        Reschedule Missed Tasks
      </button>
    ) : null}
  </div>
);

export default PlanDayCard;
