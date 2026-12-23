require("dotenv").config();

const connectDB = require("./config/db");

const express = require("express");
const cors = require("cors");
const complaintRoutes = require("./routes/complaintRoutes");
const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const authorityRoutes = require("./routes/authorityRoutes");
const commentRoutes = require("./routes/commentRoutes");

const app = express();
app.use(cors({
  origin: "http://localhost:5173",
}));
app.use(express.json());
app.use("/complaints", complaintRoutes);
app.use("/auth", authRoutes);
app.use("/admin", adminRoutes);
app.use("/authority", authorityRoutes);
app.use("/comments", commentRoutes);



// Home route
app.get("/", (req, res) => {
  res.send("Welcome to Civora Backend!");
});

// About route
app.get("/about", (req, res) => {
  res.send("Civora is a community-driven civic issue platform.");
});

// Start server
const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Civora server running on port ${PORT}`);
  });
});

