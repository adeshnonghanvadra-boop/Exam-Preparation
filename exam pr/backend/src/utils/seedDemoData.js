require("dotenv").config();
const connectDb = require("../config/db");
const User = require("../models/User");
const Exam = require("../models/Exam");
const Subject = require("../models/Subject");
const StudyPlan = require("../models/StudyPlan");
const DailyTask = require("../models/DailyTask");
const { buildStudyPlan } = require("../services/plannerService");

const run = async () => {
  await connectDb();

  await Promise.all([
    User.deleteMany({ email: "demo@smartprep.com" }),
    Exam.deleteMany({}),
    Subject.deleteMany({}),
    StudyPlan.deleteMany({}),
    DailyTask.deleteMany({})
  ]);

  const user = await User.create({
    name: "Demo Student",
    email: "demo@smartprep.com",
    password: "password123"
  });

  const exam = await Exam.create({
    user: user._id,
    name: "Semester Finals",
    examDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 18),
    dailyStudyHours: 4,
    revisionDays: 4,
    weakTopicNames: ["Electrochemistry", "Integration"]
  });

  const subjects = await Subject.insertMany([
    {
      exam: exam._id,
      name: "Physics",
      topics: [
        { title: "Optics", estimatedHours: 2 },
        { title: "Current Electricity", estimatedHours: 2, isWeak: true }
      ]
    },
    {
      exam: exam._id,
      name: "Chemistry",
      topics: [
        { title: "Electrochemistry", estimatedHours: 2, isWeak: true },
        { title: "Organic Reactions", estimatedHours: 2 }
      ]
    },
    {
      exam: exam._id,
      name: "Mathematics",
      topics: [
        { title: "Integration", estimatedHours: 2, isWeak: true },
        { title: "Probability", estimatedHours: 1.5 }
      ]
    }
  ]);

  const builtPlan = buildStudyPlan({ exam, subjects });
  const plan = await StudyPlan.create({
    user: user._id,
    exam: exam._id,
    title: "Semester Finals Preparation Plan",
    subjects: subjects.map((subject) => subject._id),
    revisionSummary: builtPlan.revisionSummary
  });

  const dailyTasks = await DailyTask.insertMany(
    builtPlan.dailyTasks.map((day) => ({
      user: user._id,
      exam: exam._id,
      studyPlan: plan._id,
      date: day.date,
      estimatedHours: day.estimatedHours,
      completedHours: 0,
      isRevisionDay: day.isRevisionDay,
      tasks: day.tasks
    }))
  );

  plan.dailyTasks = dailyTasks.map((task) => task._id);
  await plan.save();

  console.log("Demo data seeded successfully");
  process.exit(0);
};

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
