const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// ==========================================
// Register
// ==========================================
const register = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role,
    } = req.body;

    const userExists = await User.findOne({
      email,
    });

    if (userExists) {
      return res.status(400).json({
        message: "User already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(
      password,
      10
    );

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role:
        role === "employer"
          ? "employer"
          : "candidate",
    });

    res.status(201).json({
      message: "User Registered Successfully",

      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        location: user.location,
        skills: user.skills,
        bio: user.bio,
        resume: user.resume,
      },
    });
  } catch (error) {
    console.log("REGISTER ERROR:");
    console.log(error);

    res.status(500).json({
      message: error.message,
    });
  }
};


// ==========================================
// Login
// ==========================================
const login = async (req, res) => {
  try {
    const {
      email,
      password,
    } = req.body;

    const user = await User.findOne({
      email,
    });

    if (!user) {
      return res.status(400).json({
        message: "User not found",
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid password",
      });
    }

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      }
    );

    res.status(200).json({
      message: "Login Successful",

      token,

      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        location: user.location,
        skills: user.skills,
        bio: user.bio,
        resume: user.resume,
      },
    });
  } catch (error) {
    console.log("LOGIN ERROR:");
    console.log(error);

    res.status(500).json({
      message: error.message,
    });
  }
};


// ==========================================
// Get Profile
// ==========================================
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(
      req.user.id
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.status(200).json(user);
  } catch (error) {
    console.log(
      "GET PROFILE ERROR:",
      error
    );

    res.status(500).json({
      message: error.message,
    });
  }
};


// ==========================================
// Update Profile
// ==========================================
const updateProfile = async (req, res) => {
  try {
    const {
      name,
      phone,
      location,
      skills,
      bio,
    } = req.body;

    const user = await User.findById(
      req.user.id
    );

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    user.name = name;
    user.phone = phone;
    user.location = location;
    user.skills = skills;
    user.bio = bio;

    await user.save();

    res.status(200).json({
      message: "Profile Updated Successfully",

      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        location: user.location,
        skills: user.skills,
        bio: user.bio,
        resume: user.resume,
      },
    });
  } catch (error) {
    console.log(
      "UPDATE PROFILE ERROR:",
      error
    );

    res.status(500).json({
      message: error.message,
    });
  }
};


// ==========================================
// Upload / Replace Resume
// ==========================================
const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please select a resume",
      });
    }

    const user = await User.findById(
      req.user.id
    );

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    user.resume = req.file.filename;

    await user.save();

    res.status(200).json({
      message: "Resume Uploaded Successfully",
      resume: user.resume,
    });
  } catch (error) {
    console.log(
      "UPLOAD RESUME ERROR:",
      error
    );

    res.status(500).json({
      message: error.message,
    });
  }
};


// ==========================================
// Delete Resume
// ==========================================
const deleteResume = async (req, res) => {
  try {
    const user = await User.findById(
      req.user.id
    );

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    user.resume = "";

    await user.save();

    res.status(200).json({
      message: "Resume Removed Successfully",
    });
  } catch (error) {
    console.log(
      "DELETE RESUME ERROR:",
      error
    );

    res.status(500).json({
      message: error.message,
    });
  }
};


module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  uploadResume,
  deleteResume,
};