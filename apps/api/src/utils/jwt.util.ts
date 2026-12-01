import jwt from "jsonwebtoken";

function getRequiredEnv(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} is missing in environment variables`);
  }

  return value;
}

const accessSecret = getRequiredEnv("JWT_ACCESS_SECRET");
const refreshSecret = getRequiredEnv("JWT_REFRESH_SECRET");

export function generateAccessToken(userId: string): string {
  return jwt.sign(
    { userId, tokenType: "access" },
    accessSecret,
    { expiresIn: "15m" }
  );
}

export function generateRefreshToken(userId: string): string {
  return jwt.sign(
    { userId, tokenType: "refresh" },
    refreshSecret,
    { expiresIn: "7d" }
  );
}


export function verifyAccessToken(token: string): { userId: string } {
  const decoded = jwt.verify(token, accessSecret);

  if (
    typeof decoded === "string" ||
    decoded.tokenType !== "access" ||
    typeof decoded.userId !== "string"
  ) {
    throw new Error("INVALID_ACCESS_TOKEN");
  }

  return {
    userId: decoded.userId,
  };
}

export function verifyRefreshToken(token: string): { userId: string } {
  const decoded = jwt.verify(token, refreshSecret);

  if (
    typeof decoded === "string" ||
    decoded.tokenType !== "refresh" ||
    typeof decoded.userId !== "string"
  ) {
    throw new Error("INVALID_REFRESH_TOKEN");
  }

  return { userId: decoded.userId };
}