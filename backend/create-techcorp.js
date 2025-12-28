import fs from "fs";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { Tenant } from "../models/Tenant.js";
import { User } from "../models/User.js";
import { hashPassword } from "../utils/password.js";

dotenv.config();

async function createTechcorp() {
  try {
    fs.appendFileSync("seed.log", "Starting...\n");
    console.log("Connecting to MongoDB...");
    fs.appendFileSync("seed.log", "Connecting...\n");
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected");
    fs.appendFileSync("seed.log", "Connected\n");

    // Create techcorp tenant
    const tenant = await Tenant.findOneAndUpdate(
      { tenantId: "techcorp" },
      {
        $set: {
          tenantId: "techcorp",
          orgName: "TechCorp Solutions",
          branding: {
            primaryColor: "#10b981",
            companyName: "TechCorp",
            logoUrl: "https://via.placeholder.com/100x40/10b981/white?text=TechCorp"
          }
        }
      },
      { upsert: true, new: true }
    );
    console.log("Created tenant:", tenant.tenantId);
    fs.appendFileSync("seed.log", `Created tenant: ${tenant.tenantId}\n`);

    // Create admin user
    const adminPassHash = await hashPassword("Admin@123");
    const user = await User.findOneAndUpdate(
      { tenantId: "techcorp", email: "admin@techcorp.com" },
      {
        $setOnInsert: {
          tenantId: "techcorp",
          email: "admin@techcorp.com",
          name: "TechCorp Admin",
          role: "admin",
          passwordHash: adminPassHash
        }
      },
      { upsert: true, new: true }
    );
    console.log("Created user:", user.email);
    fs.appendFileSync("seed.log", `Created user: ${user.email}\n`);

    await mongoose.disconnect();
    console.log("Done");
    fs.appendFileSync("seed.log", "Done\n");
  } catch (error) {
    console.error("Error:", error);
    fs.appendFileSync("seed.log", `Error: ${error.message}\n`);
  }
}

createTechcorp();