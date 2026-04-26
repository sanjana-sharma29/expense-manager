import express from "express";
import authMiddleware from "../middleware/auth.js";
import {
  addTransaction,
  getAllTransactions,
  deleteTransaction,
  updateTransaction,
  getSummary,
} from "../controllers/transactionController.js";

const transactionRouter = express.Router();

transactionRouter.post("/add", authMiddleware, addTransaction);
transactionRouter.get("/get", authMiddleware, getAllTransactions);
transactionRouter.put("/update/:id", authMiddleware, updateTransaction);
transactionRouter.delete("/delete/:id", authMiddleware, deleteTransaction);
transactionRouter.get("/summary", authMiddleware, getSummary);

export default transactionRouter;
