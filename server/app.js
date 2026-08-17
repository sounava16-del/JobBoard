const jobRoutes = require("./routes/jobRoutes");
const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const applicationRoutes = require("./routes/applicationRoutes");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/uploads",express.static("uploads"));

app.use("/api/auth", authRoutes);
app.use("/api/jobs",jobRoutes);
app.use("/api/applications",applicationRoutes);

app.get("/", (req, res) => {
  res.send("Job Board Backend Running Successfully!");
});

module.exports = app;