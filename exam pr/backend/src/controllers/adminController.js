const User = require("../models/User");
const StudyPlan = require("../models/StudyPlan");
const Exam = require("../models/Exam");
const DailyTask = require("../models/DailyTask");
const Subject = require("../models/Subject");

// GET /api/admin/stats
const getAdminStats = async (req, res, next) => {
  try {
    const [totalUsers, totalPlans, totalExams] = await Promise.all([
      User.countDocuments({ role: "user" }),
      StudyPlan.countDocuments(),
      Exam.countDocuments()
    ]);

    res.json({ totalUsers, totalPlans, totalExams });
  } catch (error) {
    next(error);
  }
};

// GET /api/admin/users
const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find({ role: "user" })
      .select("-password")
      .sort({ createdAt: -1 });

    const usersWithStats = await Promise.all(
      users.map(async (user) => {
        const planCount = await StudyPlan.countDocuments({ user: user._id });
        return {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          createdAt: user.createdAt,
          planCount
        };
      })
    );

    res.json(usersWithStats);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/admin/users/:id
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.role === "admin") {
      return res.status(403).json({ message: "Cannot delete an admin account" });
    }

    // Cascade delete all user data
    const plans = await StudyPlan.find({ user: user._id });
    const planIds = plans.map((p) => p._id);

    await DailyTask.deleteMany({ studyPlan: { $in: planIds } });

    const examIds = plans.map((p) => p.exam);
    const subjectIds = plans.flatMap((p) => p.subjects);

    await Subject.deleteMany({ _id: { $in: subjectIds } });
    await Exam.deleteMany({ _id: { $in: examIds } });
    await StudyPlan.deleteMany({ user: user._id });
    await User.findByIdAndDelete(user._id);

    res.json({ message: "User and all associated data deleted successfully" });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAdminStats, getAllUsers, deleteUser };
