import express from "express";
import authMiddleware from "../middleware/auth.js";
import {
  addIncome,
  getAllIncome,
  deleteIncome,
  updateIncome,
  downloadIncome,
  getIncomeOverview,
} from "../controllers/incomeController.js";

const incomeRouter = express.Router();

// routes
incomeRouter.post("/add", authMiddleware,addIncome);
incomeRouter.get("/get",authMiddleware,getAllIncome);
incomeRouter.get("/", authMiddleware, getAllIncome); // Allow /api/income

incomeRouter.put("/update/:id",authMiddleware,updateIncome);
incomeRouter.get("/downloadexcel",authMiddleware,downloadIncome);

incomeRouter.delete("/delete/:id",authMiddleware, deleteIncome);
incomeRouter.get("/overview",authMiddleware,getIncomeOverview);

export default incomeRouter;