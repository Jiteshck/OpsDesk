
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/User");

// Cookie configuration
const cookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "none",
  path: "/",
  maxAge: 24 * 60 * 60 * 1000
}

// Generate JWT and store it in an HTTP-only cookie
const sendTokenCookie = (userId, res) => {
  const token = jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "1d"
    }
  );

  res.cookie("opsdesk_token", token, cookieOptions);
};

// Return only safe user information
const getSafeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email
});

// =====================================
// REGISTER USER
// POST /api/auth/register
// =====================================
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validate required fields
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: "Name, email and password are required"
      });
    }

    if (name.trim().length > 100) {
      return res.status(400).json({
        message: "Name cannot exceed 100 characters"
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters"
      });
    }

    if (Buffer.byteLength(password, "utf8") > 72) {
      return res.status(400).json({
        message: "Password cannot exceed 72 bytes"
      });
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email.trim())) {
      return res.status(400).json({
        message: "Please enter a valid email address"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Check whether email already exists
    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        message: "An account with this email already exists"
      });
    }

    // Hash password before saving
    const passwordHash = await bcrypt.hash(password, 12);

    // Create user
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash
    });

    // Generate token and set cookie
    sendTokenCookie(user._id, res);

    return res.status(201).json({
      message: "Registration successful",
      user: getSafeUser(user)
    });

  } catch (error) {
    console.error("Registration error:", error.message);

    // Handle duplicate email race condition
    if (error.code === 11000) {
      return res.status(409).json({
        message: "An account with this email already exists"
      });
    }

    return res.status(500).json({
      message: "Server error during registration"
    });
  }
};

// =====================================
// LOGIN USER
// POST /api/auth/login
// =====================================
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: "Email and password are required"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Explicitly select passwordHash because
    // User schema has select: false
    const user = await User.findOne({
      email: normalizedEmail
    }).select("+passwordHash");

    // Use the same message for both cases
    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    // Compare entered password with stored hash
    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.passwordHash
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    // Generate token and set cookie
    sendTokenCookie(user._id, res);

    return res.status(200).json({
      message: "Login successful",
      user: getSafeUser(user)
    });

  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      message: "Server error during login"
    });
  }
};

// =====================================
// LOGOUT USER
// POST /api/auth/logout
// =====================================
const logout = (req, res) => {
  res.clearCookie("opsdesk_token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    path: "/"
  });

  return res.status(200).json({
    message: "Logout successful"
  });
};

// =====================================
// GET CURRENT USER
// GET /api/auth/me
// =====================================
const getMe = (req, res) => {
  return res.status(200).json({
    user: getSafeUser(req.user)
  });
};

module.exports = {
  register,
  login,
  logout,
  getMe
};
