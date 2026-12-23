
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  try {
    // Get JWT from HTTP-only cookie
    const token = req.cookies?.opsdesk_token;

    if (!token) {
      return res.status(401).json({
        message: "Authentication required. Please log in."
      });
    }

    // Verify JWT signature and expiration
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET,
      {
        algorithms: ["HS256"]
      }
    );

    // Find the user associated with this token
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        message: "User account no longer exists. Please log in again."
      });
    }

    // Attach authenticated user to request
    req.user = user;

    // Continue to controller or next middleware
    next();

  } catch (error) {
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      return res.status(401).json({
        message: "Invalid or expired session. Please log in again."
      });
    }

    console.error("Authentication middleware error:", error.message);

    return res.status(500).json({
      message: "Authentication error"
    });
  }
};

module.exports = { protect };
