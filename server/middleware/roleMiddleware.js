const roleMiddleware = (...allowedRoles) => {
  return (req, res, next) => {
    // Check whether user information exists
    if (!req.user) {
      return res.status(401).json({
        message: "Please authenticate first!",
      });
    }

    // Check whether user's role is allowed
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: "Access forbidden! You don't have permission.",
      });
    }

    // Allow request to continue
    next();
  };
};

module.exports = roleMiddleware;