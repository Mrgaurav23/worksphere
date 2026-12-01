import type { Request, Response } from "express";
import { z } from "zod";
import { registerUser,loginUser,refreshUserSession,logoutUser } from "../services/auth.service.js";
import type { AuthRequest } from "../middleware/auth.middleware.js";
import { findUserById } from "../repositories/user.repository.js";

const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(255),
  password: z.string().min(8).max(72),
});

export async function register(
  req: Request,
  res: Response
): Promise<void> {
  // Validate request body
  const validation = registerSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: validation.error.issues,
    });
    return;
  }

  try {
    const user = await registerUser(validation.data);

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        platformRole: user.platform_role,
      },
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "EMAIL_ALREADY_EXISTS"
    ) {
      res.status(409).json({
        success: false,
        message: "Email already registered",
      });
      return;
    }

    console.error("Registration error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}


const loginSchema = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(1).max(72),
});

export async function login(req: Request, res: Response) {
  const validation = loginSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: "Invalid input",
      errors: validation.error.flatten(),
    });
    return;
  }

  try {
    const result = await loginUser(validation.data);

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "INVALID_CREDENTIALS"
    ) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
      return;
    }

    console.error("Login error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}


export async function getMe(req: AuthRequest, res: Response) {
  try {
    if (!req.user?.id) {
      res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
      return;
    }

    const user = await findUserById(req.user.id);

    if (!user) {
      res.status(404).json({
        success: false,
        message: "User not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "User profile fetched successfully",
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        platformRole: user.platform_role,
      },
    });
  } catch (error) {
    console.error("Get profile error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

export async function refresh(req: Request, res: Response) {
  const schema = z.object({
    refreshToken: z.string().min(1),
  });

  const validation = schema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: "Refresh token is required",
    });
    return;
  }

  try {
    const tokens = await refreshUserSession(
      validation.data.refreshToken
    );

    res.status(200).json({
      success: true,
      message: "Token refreshed successfully",
      data: tokens,
    });
  } catch {
    res.status(401).json({
      success: false,
      message: "Invalid or expired refresh token",
    });
  }
}

export async function logout(req: Request, res: Response) {
  const schema = z.object({
    refreshToken: z.string().min(1),
  });

  const validation = schema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: "Refresh token is required",
    });
    return;
  }

  try {
    await logoutUser(validation.data.refreshToken);

    res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch {
    res.status(500).json({
      success: false,
      message: "Logout failed",
    });
  }
}