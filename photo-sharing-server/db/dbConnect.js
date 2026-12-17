const path = require("path");
const mongoose = require("mongoose");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

async function dbConnect() {
  if (!process.env.DB_URL) {
    console.error(
      "Missing DB_URL in photo-sharing-server/.env. Unable to connect to MongoDB Atlas."
    );
    return;
  }

  try {
    await mongoose.connect(process.env.DB_URL);
    console.log("Successfully connected to MongoDB Atlas!");
  } catch (error) {
    console.log("Unable to connect to MongoDB Atlas!");
    console.error(error);
  }
}

module.exports = dbConnect;
