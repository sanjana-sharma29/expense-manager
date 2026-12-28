import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import path from "path";
import { fileURLToPath } from "url";
import { connectDB } from "./config/db.js";
import userRouter from "./routes/userRouter.js";
import incomeRouter from "./routes/incomeRoute.js";
import transactionRouter from "./routes/transactionRoute.js";
import dns from "node:dns";

dns.setServers(["8.8.8.8", "8.8.4.4"]);
dotenv.config(); // MUST BE FIRST


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set("trust proxy", 1);
const PORT = process.env.PORT || 4000;

// Security
app.use(helmet());
app.use(helmet.crossOriginResourcePolicy({ policy: "cross-origin" }));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000, // adjust as needed
});
app.use("/api/", limiter);

// Middleware
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Static folder
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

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

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: err.message || "Internal Server Error" });
});

app.get("/", (req, res) => {
  res.send("api working");
});

app.listen(PORT, () => {
  console.log(`🚀 server running on port ${PORT}`);
});