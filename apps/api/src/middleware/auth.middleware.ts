import type { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../utils/jwt.util.js";
import { ACCESS_COOKIE_NAME } from "../utils/auth-cookie.util.js";

export interface AuthRequest extends Request {
  user?: { id: string };
}

export function authenticate(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const token = req.cookies?.[ACCESS_COOKIE_NAME];

    if (!token) {
      res.status(401).json({
        success: false,
        message: "Access token is required",
      });
      return;
    }

    const decoded = verifyAccessToken(token);

    req.user = { id: decoded.userId };

    next();
  } catch {
    res.status(401).json({
      success: false,
      message: "Invalid or expired access token",
    });
  }
}