import express from "express";
import authMiddleware from "../middleware/auth.js";
import { getInsights, getTip } from "../controllers/aiController.js";

const aiRouter = express.Router();

aiRouter.get("/insights", authMiddleware, getInsights);
aiRouter.get("/tip", authMiddleware, getTip);

export default aiRouter;
