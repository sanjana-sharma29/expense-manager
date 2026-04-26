import User from "../models/userModel.js";
import jwt from "jsonwebtoken";

const JWT_SECRET = "your_jwt_secret_here";

export default async function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    // DEBUG: log minimal auth context
    console.log("[auth] path:", req.method, req.originalUrl);
    console.log("[auth] hasAuthHeader:", !!authHeader);

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Not authorized or token missing",
      });
    }

    const token = authHeader.split(" ")[1];
    console.log("[auth] tokenLen:", token?.length);

    const payload = jwt.verify(token, JWT_SECRET);

    const user = await User.findById(payload.userId).select("_id name email");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found",
      });
    }

    // ✅ attach user
    req.user = user;

    // ✅ ALSO add this (very useful)
    req.userId = user._id;

    next();
  } catch (error) {
    console.error("[auth] JWT verification failed:", error?.message);

    return res.status(401).json({
      success: false,
      message: "Token invalid or expired",
    });
  }
}