require("dotenv").config();

const connectDB = require("./config/db");
const app = require("./app");

const {
  verifyEmailConnection,
} = require("./utils/email");

const PORT = process.env.PORT || 5000;


// ==========================================
// Connect MongoDB
// ==========================================

connectDB();


// ==========================================
// Start Server
// ==========================================

app.listen(PORT, () => {
  console.log(
    `Server is running on port ${PORT}`
  );

  // Check Gmail connection
  verifyEmailConnection();
});