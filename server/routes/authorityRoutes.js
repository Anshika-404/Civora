const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

// Authority dashboard route
router.get(
  "/dashboard",
  authMiddleware,
  roleMiddleware("authority", "admin"),
  (req, res) => {
    res.status(200).json({
      message: "Welcome to the Authority Dashboard!",
      user: req.user,
    });
  }
);

module.exports = router;