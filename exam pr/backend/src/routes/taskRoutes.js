const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { toggleTaskCompletion, rescheduleMissedTasks } = require("../controllers/taskController");

const router = express.Router();

router.patch("/:taskId", protect, toggleTaskCompletion);
router.post("/:taskId/reschedule", protect, rescheduleMissedTasks);

module.exports = router;
