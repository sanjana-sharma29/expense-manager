import mongoose from "mongoose";
import { seedDemoData } from "../utils/demoSeeder.js";

export const connectDB = async () => {
  try {
    await mongoose.connect("mongodb://127.0.0.1:27017/expense");
    console.log("DB CONNECTED");
    await seedDemoData();
  } catch (error) {
    console.error("DB Connection Error:", error);
  }
};