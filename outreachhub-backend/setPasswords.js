const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const AdminUser = require("./models/AdminUser");
const WorkspaceUser = require("./models/WorkspaceUser");

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  const hashedPassword = await bcrypt.hash("123456", 10);

  await AdminUser.updateMany({}, { $set: { passwordHash: hashedPassword } });
  await WorkspaceUser.updateMany({}, { $set: { passwordHash: hashedPassword } });

  console.log("All test user passwords updated to: 123456");
  process.exit();
}

run();
