const DailyTask = require("../models/DailyTask");
const StudyPlan = require("../models/StudyPlan");
const Subject = require("../models/Subject");
const { calculateProgress, calculateStreak } = require("../services/plannerService");

const updatePlanMetrics = async (studyPlanId) => {
  const plan = await StudyPlan.findById(studyPlanId);
  const dailyTasks = await DailyTask.find({ studyPlan: studyPlanId }).sort({ date: 1 });

  plan.progress = calculateProgress(dailyTasks);
  plan.streak = calculateStreak(dailyTasks);
  await plan.save();
};

const toggleTaskCompletion = async (req, res, next) => {
  try {
    const dailyTask = await DailyTask.findOne({ _id: req.params.taskId, user: req.user._id });
    if (!dailyTask) {
      return res.status(404).json({ message: "Daily task not found" });
    }

    const { itemIndex, completed } = req.body;
    const taskItem = dailyTask.tasks[itemIndex];
    if (!taskItem) {
      return res.status(404).json({ message: "Task item not found" });
    }

    taskItem.completed = completed;
    dailyTask.completedHours = Number(
      dailyTask.tasks.filter((item) => item.completed).reduce((sum, item) => sum + item.estimatedHours, 0).toFixed(1)
    );
    await dailyTask.save();

    if (taskItem.subjectId) {
      const subject = await Subject.findById(taskItem.subjectId);
      if (subject) {
        const matchedTopic = subject.topics.find((topic) => topic.title === taskItem.topic);
        if (matchedTopic) {
          matchedTopic.completed = completed;
          const completedTopics = subject.topics.filter((topic) => topic.completed).length;
          subject.progress = Math.round((completedTopics / subject.topics.length) * 100);
          await subject.save();
        }
      }
    }

    await updatePlanMetrics(dailyTask.studyPlan);
    res.json({ message: "Task updated successfully", dailyTask });
  } catch (error) {
    next(error);
  }
};

const rescheduleMissedTasks = async (req, res, next) => {
  try {
    const dailyTask = await DailyTask.findOne({ _id: req.params.taskId, user: req.user._id });
    if (!dailyTask) {
      return res.status(404).json({ message: "Daily task not found" });
    }

    const incompleteTasks = dailyTask.tasks.filter((task) => !task.completed);
    if (!incompleteTasks.length) {
      return res.status(400).json({ message: "No missed tasks to reschedule" });
    }

    const nextTaskDay = await DailyTask.findOne({
      studyPlan: dailyTask.studyPlan,
      date: { $gt: dailyTask.date }
    }).sort({ date: 1 });

    if (!nextTaskDay) {
      return res.status(400).json({ message: "No future day available for rescheduling" });
    }

    nextTaskDay.tasks.push(
      ...incompleteTasks.map((task) => ({
        ...task.toObject(),
        type: "carry-forward"
      }))
    );
    nextTaskDay.estimatedHours = Number(nextTaskDay.tasks.reduce((sum, task) => sum + task.estimatedHours, 0).toFixed(1));

    dailyTask.tasks = dailyTask.tasks.filter((task) => task.completed);
    dailyTask.estimatedHours = Number(dailyTask.tasks.reduce((sum, task) => sum + task.estimatedHours, 0).toFixed(1));

    await Promise.all([dailyTask.save(), nextTaskDay.save()]);
    await updatePlanMetrics(dailyTask.studyPlan);

    res.json({
      message: "Missed tasks moved to the next available day",
      from: dailyTask,
      to: nextTaskDay
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { toggleTaskCompletion, rescheduleMissedTasks };
