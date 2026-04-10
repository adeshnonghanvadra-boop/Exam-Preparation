const mongoose = require("mongoose");

const topicSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    isWeak: {
      type: Boolean,
      default: false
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

const subjectSchema = new mongoose.Schema(
  {
    exam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Exam",
      required: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    color: {
      type: String,
      default: "#0f766e"
    },
    topics: [topicSchema],
    progress: {
      type: Number,
      default: 0
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Subject", subjectSchema);
