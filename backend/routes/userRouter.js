import express from "express";
import {
  getCurrentUser,
  loginUser,
  registerUser,
  updatePassword,
  updateProfile,
  refreshToken,
  logoutUser
} from "../controllers/userController.js";

import authMiddleware from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

const userRouter = express.Router();

// Public routes
userRouter.post("/register", registerUser);
userRouter.post("/login", loginUser);
userRouter.post("/refresh-token", refreshToken);
userRouter.post("/logout", logoutUser);

// Protected routes
userRouter.get("/me", authMiddleware, getCurrentUser);
userRouter.put("/profile", authMiddleware, upload.single("profileImage"), updateProfile);
userRouter.put("/update", authMiddleware, upload.single("profileImage"), updateProfile); // alias for frontend
userRouter.put("/password", authMiddleware, updatePassword);

export default userRouter;