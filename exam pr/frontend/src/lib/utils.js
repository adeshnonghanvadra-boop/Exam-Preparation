export const formatDate = (value) =>
  new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });

export const formatPercent = (value) => `${Math.round(value || 0)}%`;

export const getTaskTypeLabel = (type) => {
  const labels = {
    study: "Study",
    revision: "Revision",
    "weak-revision": "Weak Revision",
    "carry-forward": "Carry Forward"
  };

  return labels[type] || "Task";
};

export const calculateTaskCompletion = (dailyTasks = []) => {
  const items = dailyTasks.flatMap((day) => day.tasks || []);
  if (!items.length) {
    return 0;
  }

  const completed = items.filter((task) => task.completed).length;
  return Math.round((completed / items.length) * 100);
};
