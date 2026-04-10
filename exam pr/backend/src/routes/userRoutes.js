const express = require("express");
const { updateProfile, getSavedPlans } = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.put("/profile", protect, updateProfile);
router.get("/plans", protect, getSavedPlans);

module.exports = router;
