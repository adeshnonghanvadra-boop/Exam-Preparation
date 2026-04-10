const mongoose = require("mongoose");

const taskItemSchema = new mongoose.Schema(
  {
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject"
    },
    subjectName: {
      type: String,
      required: true
    },
    topic: {
      type: String,
      required: true
    },
    isWeak: {
      type: Boolean,
      default: false
    },
    type: {
      type: String,
      enum: ["study", "revision", "weak-revision", "carry-forward"],
      default: "study"
    },
    estimatedHours: {
      type: Number,
      default: 1
    },
    completed: {
      type: Boolean,
      default: false
    }
  },
  { _id: false }
);

const dailyTaskSchema = new mongoose.Schema(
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
    studyPlan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "StudyPlan",
      required: true
    },
    date: {
      type: Date,
      required: true
    },
    estimatedHours: {
      type: Number,
      default: 0
    },
    completedHours: {
      type: Number,
      default: 0
    },
    isRevisionDay: {
      type: Boolean,
      default: false
    },
    tasks: [taskItemSchema]
  },
  { timestamps: true }
);

module.exports = mongoose.model("DailyTask", dailyTaskSchema);
