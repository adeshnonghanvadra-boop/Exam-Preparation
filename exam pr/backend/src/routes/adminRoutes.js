const express = require("express");
const { getAdminStats, getAllUsers, deleteUser } = require("../controllers/adminController");
const { protect } = require("../middleware/authMiddleware");
const { adminProtect } = require("../middleware/adminMiddleware");

const router = express.Router();

// All admin routes require auth + admin role
router.use(protect, adminProtect);

router.get("/stats", getAdminStats);
router.get("/users", getAllUsers);
router.delete("/users/:id", deleteUser);

module.exports = router;
