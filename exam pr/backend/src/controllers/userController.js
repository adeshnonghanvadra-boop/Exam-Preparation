const User = require("../models/User");
const StudyPlan = require("../models/StudyPlan");

const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.name = req.body.name || user.name;
    user.themePreference = req.body.themePreference || user.themePreference;

    if (req.body.password) {
      user.password = req.body.password;
    }

    const updatedUser = await user.save();

    res.json({
      id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      themePreference: updatedUser.themePreference
    });
  } catch (error) {
    next(error);
  }
};

const getSavedPlans = async (req, res, next) => {
  try {
    const plans = await StudyPlan.find({ user: req.user._id })
      .populate("exam")
      .sort({ createdAt: -1 });

    res.json(plans);
  } catch (error) {
    next(error);
  }
};

module.exports = { updateProfile, getSavedPlans };
