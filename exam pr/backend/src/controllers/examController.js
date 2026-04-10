const Exam = require("../models/Exam");
const Subject = require("../models/Subject");
const StudyPlan = require("../models/StudyPlan");
const DailyTask = require("../models/DailyTask");
const { buildStudyPlan, calculateProgress, calculateStreak } = require("../services/plannerService");

const palette = ["#0f766e", "#2563eb", "#9333ea", "#ea580c", "#0891b2"];

const syncSubjectProgress = async (subjectIds) => {
  const subjects = await Subject.find({ _id: { $in: subjectIds } });

  await Promise.all(
    subjects.map(async (subject) => {
      if (!subject.topics.length) {
        subject.progress = 0;
      } else {
        const completedTopics = subject.topics.filter((topic) => topic.completed).length;
        subject.progress = Math.round((completedTopics / subject.topics.length) * 100);
      }

      await subject.save();
    })
  );
};

const createPlan = async (req, res, next) => {
  try {
    const { examName, examDate, dailyStudyHours, revisionDays, subjects = [], weakTopics = [], notes } = req.body;

    if (!examName || !examDate || !dailyStudyHours || !subjects.length) {
      return res.status(400).json({ message: "Exam details and at least one subject are required" });
    }

    const exam = await Exam.create({
      user: req.user._id,
      name: examName,
      examDate,
      dailyStudyHours,
      revisionDays: revisionDays || 3,
      weakTopicNames: weakTopics,
      notes
    });

    const createdSubjects = await Subject.insertMany(
      subjects.map((subject, index) => ({
        exam: exam._id,
        name: subject.name,
        color: subject.color || palette[index % palette.length],
        topics: subject.topics.map((topic) => ({
          title: topic.title,
          isWeak: topic.isWeak || weakTopics.includes(topic.title),
          estimatedHours: topic.estimatedHours || 1
        }))
      }))
    );

    const builtPlan = buildStudyPlan({ exam, subjects: createdSubjects });
    const studyPlan = await StudyPlan.create({
      user: req.user._id,
      exam: exam._id,
      title: `${exam.name} Preparation Plan`,
      subjects: createdSubjects.map((subject) => subject._id),
      revisionSummary: builtPlan.revisionSummary
    });

    const dailyTasks = await DailyTask.insertMany(
      builtPlan.dailyTasks.map((taskDay) => ({
        user: req.user._id,
        exam: exam._id,
        studyPlan: studyPlan._id,
        date: taskDay.date,
        estimatedHours: taskDay.estimatedHours,
        completedHours: taskDay.completedHours,
        isRevisionDay: taskDay.isRevisionDay,
        tasks: taskDay.tasks
      }))
    );

    studyPlan.dailyTasks = dailyTasks.map((task) => task._id);
    studyPlan.progress = calculateProgress(dailyTasks);
    studyPlan.streak = calculateStreak(dailyTasks);
    await studyPlan.save();

    res.status(201).json({
      message: "Study plan generated successfully",
      exam,
      studyPlan,
      subjects: createdSubjects,
      dailyTasks
    });
  } catch (error) {
    next(error);
  }
};

const getDashboard = async (req, res, next) => {
  try {
    const latestPlan = await StudyPlan.findOne({ user: req.user._id })
      .populate("exam")
      .sort({ createdAt: -1 });

    if (!latestPlan) {
      return res.json({
        userName: req.user.name,
        examCountdown: null,
        summary: { totalSubjects: 0, totalTopics: 0, completedTasks: 0, pendingTasks: 0 },
        todayTasks: null,
        progress: 0,
        streak: 0,
        subjectProgress: []
      });
    }

    await syncSubjectProgress(latestPlan.subjects);

    const [subjects, dailyTasks] = await Promise.all([
      Subject.find({ _id: { $in: latestPlan.subjects } }),
      DailyTask.find({ studyPlan: latestPlan._id }).sort({ date: 1 })
    ]);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const taskItems = dailyTasks.flatMap((day) => day.tasks);
    const todayTasks = dailyTasks.find((day) => new Date(day.date).toDateString() === today.toDateString()) || null;
    const examCountdown = Math.max(
      0,
      Math.ceil((new Date(latestPlan.exam.examDate).setHours(0, 0, 0, 0) - today.getTime()) / (1000 * 60 * 60 * 24))
    );

    latestPlan.progress = calculateProgress(dailyTasks);
    latestPlan.streak = calculateStreak(dailyTasks);
    await latestPlan.save();

    res.json({
      userName: req.user.name,
      examCountdown,
      exam: latestPlan.exam,
      summary: {
        totalSubjects: subjects.length,
        totalTopics: subjects.reduce((sum, subject) => sum + subject.topics.length, 0),
        completedTasks: taskItems.filter((task) => task.completed).length,
        pendingTasks: taskItems.filter((task) => !task.completed).length
      },
      todayTasks,
      progress: latestPlan.progress,
      streak: latestPlan.streak,
      subjectProgress: subjects.map((subject) => ({
        id: subject._id,
        name: subject.name,
        progress: subject.progress,
        color: subject.color
      }))
    });
  } catch (error) {
    next(error);
  }
};

const getPlans = async (req, res, next) => {
  try {
    const plans = await StudyPlan.find({ user: req.user._id })
      .populate("exam")
      .sort({ createdAt: -1 });

    res.json(plans);
  } catch (error) {
    next(error);
  }
};

const getPlanById = async (req, res, next) => {
  try {
    const plan = await StudyPlan.findOne({ _id: req.params.id, user: req.user._id }).populate("exam");
    if (!plan) {
      return res.status(404).json({ message: "Study plan not found" });
    }

    const [subjects, dailyTasks] = await Promise.all([
      Subject.find({ _id: { $in: plan.subjects } }),
      DailyTask.find({ studyPlan: plan._id }).sort({ date: 1 })
    ]);

    res.json({ plan, subjects, dailyTasks });
  } catch (error) {
    next(error);
  }
};

const updateExamDetails = async (req, res, next) => {
  try {
    const plan = await StudyPlan.findOne({ _id: req.params.id, user: req.user._id });
    if (!plan) {
      return res.status(404).json({ message: "Study plan not found" });
    }

    const exam = await Exam.findById(plan.exam);
    if (!exam) {
      return res.status(404).json({ message: "Exam not found" });
    }

    exam.name = req.body.examName || exam.name;
    exam.examDate = req.body.examDate || exam.examDate;
    exam.dailyStudyHours = req.body.dailyStudyHours || exam.dailyStudyHours;
    exam.revisionDays = req.body.revisionDays || exam.revisionDays;
    exam.weakTopicNames = req.body.weakTopics || exam.weakTopicNames;
    exam.notes = req.body.notes ?? exam.notes;
    await exam.save();

    res.json({ message: "Exam updated successfully", exam });
  } catch (error) {
    next(error);
  }
};

const updateSubjects = async (req, res, next) => {
  try {
    const plan = await StudyPlan.findOne({ _id: req.params.id, user: req.user._id });
    if (!plan) {
      return res.status(404).json({ message: "Study plan not found" });
    }

    const { subjects = [] } = req.body;
    await Subject.deleteMany({ _id: { $in: plan.subjects } });

    const createdSubjects = await Subject.insertMany(
      subjects.map((subject, index) => ({
        exam: plan.exam,
        name: subject.name,
        color: subject.color || palette[index % palette.length],
        topics: subject.topics
      }))
    );

    plan.subjects = createdSubjects.map((subject) => subject._id);
    await plan.save();

    res.json({ message: "Subjects updated successfully", subjects: createdSubjects });
  } catch (error) {
    next(error);
  }
};

const regeneratePlan = async (req, res, next) => {
  try {
    const plan = await StudyPlan.findOne({ _id: req.params.id, user: req.user._id });
    if (!plan) {
      return res.status(404).json({ message: "Study plan not found" });
    }

    const [exam, subjects] = await Promise.all([
      Exam.findById(plan.exam),
      Subject.find({ _id: { $in: plan.subjects } })
    ]);

    await DailyTask.deleteMany({ studyPlan: plan._id });
    const rebuilt = buildStudyPlan({ exam, subjects });

    const dailyTasks = await DailyTask.insertMany(
      rebuilt.dailyTasks.map((taskDay) => ({
        user: req.user._id,
        exam: exam._id,
        studyPlan: plan._id,
        date: taskDay.date,
        estimatedHours: taskDay.estimatedHours,
        completedHours: taskDay.completedHours,
        isRevisionDay: taskDay.isRevisionDay,
        tasks: taskDay.tasks
      }))
    );

    plan.dailyTasks = dailyTasks.map((task) => task._id);
    plan.revisionSummary = rebuilt.revisionSummary;
    plan.progress = calculateProgress(dailyTasks);
    plan.streak = calculateStreak(dailyTasks);
    await plan.save();

    res.json({ message: "Plan regenerated successfully", plan, dailyTasks });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createPlan,
  getDashboard,
  getPlans,
  getPlanById,
  updateExamDetails,
  updateSubjects,
  regeneratePlan
};
