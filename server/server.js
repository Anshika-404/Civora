require("dotenv").config();

const connectDB = require("./config/db");

const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const complaintRoutes = require("./routes/complaintRoutes");
const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const authorityRoutes = require("./routes/authorityRoutes");
const commentRoutes = require("./routes/commentRoutes");

const app = express();

const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

// Create HTTP server
const server = http.createServer(app);

// Configure Socket.IO
const io = new Server(server, {
  cors: {
    origin: CLIENT_URL,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  },
});

// Make Socket.IO accessible inside controllers
app.set("io", io);

// Socket connection handling
io.on("connection", (socket) => {
  console.log("A user connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("A user disconnected:", socket.id);
  });
});

// Middleware
app.use(
  cors({
    origin: CLIENT_URL,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  })
);

app.use(express.json({ limit: "10kb" }));

// Routes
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

// Global Error Handling Middleware
app.use((err, req, res, next) => {
  console.error("Server Error:", err.message);

  res.status(err.status || 500).json({
    success: false,
    message:
      err.status && err.status < 500
        ? err.message
        : "Internal Server Error!",
  });
});

// Start server
const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`Civora server running on port ${PORT}`);
  });
});