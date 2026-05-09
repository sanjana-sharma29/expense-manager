import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import userRouter from "./routes/userRouter.js";
import incomeRouter from "./routes/incomeRoute.js";
import transactionRouter from "./routes/transactionRoute.js";

dotenv.config(); // MUST BE FIRST
console.log("JWT_SECRET =", process.env.JWT_SECRET);

const app = express();
const PORT = 4000;

// middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// db
connectDB();

// routes
// Auth
app.use("/api/auth", userRouter);
app.use("/api/user", userRouter); // alias (legacy)

// Income
app.use("/api/income", incomeRouter);
app.use("/api/user/income", incomeRouter); // alias (legacy)

// Expense/Transactions
app.use("/api/transaction", transactionRouter);
app.use("/api/expense", transactionRouter); // alias (treat "expense" as transactions API)

app.get("/", (req, res) => {
  res.send("api working");
});

app.listen(PORT, () => {
  console.log(`🚀 server running on port ${PORT}`);
});