const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  try {
    // Get token from request headers
    const authHeader = req.headers.authorization;

    // Check if token exists
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Access denied! No token provided.",
      });
    }

    // Extract token
    const token = authHeader.split(" ")[1];

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured!");
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded.id || !decoded.role) {
      return res.status(401).json({
        message: "Invalid authentication token!",
      });
    }

    // Attach user information to request
    req.user = decoded;

    // Allow request to continue
    next();

  } catch (error) {
    console.error("Authentication Error:", error.message);

    if (error.message === "JWT_SECRET is not configured!") {
      return res.status(500).json({
        message: "Server authentication configuration error!",
      });
    }

    return res.status(401).json({
      message: "Invalid or expired token!",
    });
  }
};

module.exports = authMiddleware;