
import mongoose from "mongoose";
import { seedDemoData } from "../utils/demoSeeder.js";

let isConnected = false;

export const connectDB = async () => {
  if (isConnected) return;

  try {
    const mongoURI = process.env.MONGO_URI;

    if (!mongoURI) {
      throw new Error("MONGO_URI is missing");
    }

    await mongoose.connect(mongoURI);

    isConnected = mongoose.connection.readyState === 1;

    console.log("MongoDB Atlas Connected");

    await seedDemoData();

  } catch (error) {
    console.error("DB Connection Error:", error);
    throw error;
  }
};
