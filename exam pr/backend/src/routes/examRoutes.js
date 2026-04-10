const express = require("express");
const {
  createPlan,
  getDashboard,
  getPlans,
  getPlanById,
  updateExamDetails,
  updateSubjects,
  regeneratePlan
} = require("../controllers/examController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/dashboard", protect, getDashboard);
router.post("/", protect, createPlan);
router.get("/plans", protect, getPlans);
router.get("/plans/:id", protect, getPlanById);
router.put("/plans/:id/exam", protect, updateExamDetails);
router.put("/plans/:id/subjects", protect, updateSubjects);
router.post("/plans/:id/regenerate", protect, regeneratePlan);

module.exports = router;
