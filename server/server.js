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

// Create HTTP server
const server = http.createServer(app);

// Configure Socket.IO
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE"],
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
    origin: "http://localhost:5173",
  })
);

app.use(express.json());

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

// Start server
const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`Civora server running on port ${PORT}`);
  });
});