const MS_PER_DAY = 1000 * 60 * 60 * 24;

const normalizeTopic = (topic, subjectName, subjectId, weakTopicNames) => {
  const isWeak = topic.isWeak || weakTopicNames.includes(topic.title.trim().toLowerCase());

  return {
    subjectId,
    subjectName,
    topic: topic.title,
    isWeak,
    type: "study",
    estimatedHours: Math.max(0.5, Number(topic.estimatedHours || 1)) + (isWeak ? 0.5 : 0)
  };
};

const createDateRange = (startDate, totalDays) => {
  const days = [];
  for (let index = 0; index < totalDays; index += 1) {
    const current = new Date(startDate);
    current.setDate(current.getDate() + index);
    days.push(current);
  }
  return days;
};

const calculateProgress = (dailyTasks) => {
  const items = dailyTasks.flatMap((day) => day.tasks);
  if (!items.length) {
    return 0;
  }

  const completedCount = items.filter((item) => item.completed).length;
  return Math.round((completedCount / items.length) * 100);
};

const calculateStreak = (dailyTasks) => {
  const sorted = [...dailyTasks].sort((a, b) => new Date(b.date) - new Date(a.date));
  let streak = 0;

  for (const day of sorted) {
    if (day.tasks.length && day.tasks.every((task) => task.completed)) {
      streak += 1;
    } else {
      break;
    }
  }

  return streak;
};

const groupRevisionTopics = (subjects) =>
  subjects.flatMap((subject) =>
    subject.topics.map((topic) => ({
      subjectId: subject._id,
      subjectName: subject.name,
      topic: topic.title,
      isWeak: topic.isWeak,
      type: topic.isWeak ? "weak-revision" : "revision",
      estimatedHours: topic.isWeak ? 1.5 : 1
    }))
  );

const buildStudyPlan = ({ exam, subjects }) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const examDate = new Date(exam.examDate);
  examDate.setHours(0, 0, 0, 0);

  const daysUntilExam = Math.max(1, Math.ceil((examDate - today) / MS_PER_DAY));
  const revisionDays = Math.min(exam.revisionDays || 3, Math.max(1, daysUntilExam - 1));
  const studyDaysCount = Math.max(1, daysUntilExam - revisionDays);
  const studyDates = createDateRange(today, studyDaysCount);
  const revisionDates = createDateRange(new Date(today.getTime() + studyDaysCount * MS_PER_DAY), revisionDays);
  const weakTopicNames = (exam.weakTopicNames || []).map((item) => item.trim().toLowerCase());

  const topicPool = subjects
    .flatMap((subject) =>
      subject.topics.map((topic) => normalizeTopic(topic, subject.name, subject._id, weakTopicNames))
    )
    .sort((a, b) => Number(b.isWeak) - Number(a.isWeak));

  const studyDays = studyDates.map((date) => ({
    date,
    estimatedHours: 0,
    completedHours: 0,
    isRevisionDay: false,
    tasks: []
  }));

  const dailyCapacity = Number(exam.dailyStudyHours || 2);
  let dayIndex = 0;

  for (const topic of topicPool) {
    let placed = false;
    let attempts = 0;

    while (!placed && attempts < studyDays.length * 2) {
      const targetDay = studyDays[dayIndex % studyDays.length];
      const projectedHours = targetDay.estimatedHours + topic.estimatedHours;

      if (projectedHours <= dailyCapacity || targetDay.tasks.length === 0) {
        targetDay.tasks.push(topic);
        targetDay.estimatedHours = Number(projectedHours.toFixed(1));
        placed = true;
      }

      dayIndex += 1;
      attempts += 1;
    }

    if (!placed) {
      const lightestDay = studyDays.reduce((best, current) =>
        current.estimatedHours < best.estimatedHours ? current : best
      );
      lightestDay.tasks.push(topic);
      lightestDay.estimatedHours = Number((lightestDay.estimatedHours + topic.estimatedHours).toFixed(1));
    }
  }

  const revisionTopics = groupRevisionTopics(subjects);
  const revisionDaysList = revisionDates.map((date, index) => {
    const tasks = revisionTopics.filter((_, taskIndex) => taskIndex % revisionDates.length === index);
    const estimatedHours = tasks.reduce((sum, task) => sum + task.estimatedHours, 0);

    return {
      date,
      estimatedHours: Number(estimatedHours.toFixed(1)),
      completedHours: 0,
      isRevisionDay: true,
      tasks
    };
  });

  const revisionSummary = revisionDaysList.map((day) => {
    const weakCount = day.tasks.filter((task) => task.isWeak).length;
    return `${day.date.toDateString()}: ${day.tasks.length} revision tasks${weakCount ? `, including ${weakCount} weak-topic revisions` : ""}`;
  });

  return {
    daysUntilExam,
    revisionDays,
    dailyTasks: [...studyDays, ...revisionDaysList],
    revisionSummary
  };
};

module.exports = {
  buildStudyPlan,
  calculateProgress,
  calculateStreak
};
