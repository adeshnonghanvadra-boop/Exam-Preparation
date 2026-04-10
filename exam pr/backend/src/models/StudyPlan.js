const mongoose = require("mongoose");

const studyPlanSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    exam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Exam",
      required: true
    },
    title: {
      type: String,
      required: true
    },
    subjects: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Subject"
      }
    ],
    dailyTasks: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "DailyTask"
      }
    ],
    status: {
      type: String,
      enum: ["active", "completed"],
      default: "active"
    },
    revisionSummary: {
      type: [String],
      default: []
    },
    progress: {
      type: Number,
      default: 0
    },
    streak: {
      type: Number,
      default: 0
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("StudyPlan", studyPlanSchema);
