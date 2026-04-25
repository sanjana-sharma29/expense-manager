import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import userRouter from "./routes/userRouter.js";
import incomeRouter from "./routes/incomeRoute.js";

// dotenv.config(); // MUST BE FIRST

// 🔥 DEBUG (keep this for now)
// console.log("ENV CHECK:", process.env.MONGO_URI);

const app = express();
const PORT = 4000;

// middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// db
connectDB();

// routes
app.use("/api/user", userRouter);
app.use("/api/user/income",incomeRouter);

app.get("/", (req, res) => {
  res.send("api working");
});

app.listen(PORT, () => {
  console.log(`🚀 server running on port ${PORT}`);
});