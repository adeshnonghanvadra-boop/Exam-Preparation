const mongoose = require("mongoose");

const examSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    examDate: {
      type: Date,
      required: true
    },
    dailyStudyHours: {
      type: Number,
      required: true,
      min: 1
    },
    revisionDays: {
      type: Number,
      default: 3
    },
    weakTopicNames: {
      type: [String],
      default: []
    },
    notes: {
      type: String,
      default: ""
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Exam", examSchema);
