import { hashPassword } from "../utils/password.util.js";
import {
  createUser,
  findUserByEmail,
  findUserByEmailForAuth,
} from "../repositories/user.repository.js";
import { comparePassword } from "../utils/password.util.js";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "../utils/jwt.util.js";
import { 
  createSession, 
  rotateSessionToken,
  revokeSessionByTokenHash 
} from "../repositories/session.repository.js";
import { hashToken } from "../utils/token.util.js";


interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export async function registerUser(input: RegisterInput) {
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();

  // 1. Check existing user
  const existingUser = await findUserByEmail(email);

  if (existingUser) {
    throw new Error("EMAIL_ALREADY_EXISTS");
  }

  // 2. Hash password
  const passwordHash = await hashPassword(input.password);

  // 3. Create user
  try {
    const user = await createUser({
      name,
      email,
      passwordHash,
    });

    // 4. Return safe user data
    return user;
  } catch (error) {
    // Handle duplicate email race condition
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      throw new Error("EMAIL_ALREADY_EXISTS");
    }

    throw error;
  }
}


export async function loginUser(input: {
  email: string;
  password: string;
}) {
  const email = input.email.trim().toLowerCase();

  // Step 1: Find user
  const user = await findUserByEmailForAuth(email);

  if (!user) {
    throw new Error("INVALID_CREDENTIALS IN EMAIL");
  }

  // Step 2: Verify password
  const isPasswordValid = await comparePassword(
    input.password,
    user.password_hash
  );

  if (!isPasswordValid) {
    throw new Error("INVALID_CREDENTIALS IN PASSWORD");
  }

  // Step 3: Generate tokens
  const accessToken = generateAccessToken(user.id);
  const refreshToken = generateRefreshToken(user.id);

    // Refresh token ka hash generate karo
  const refreshTokenHash = hashToken(refreshToken);

  // Session expiry calculate karo (7 days)
  const expiresAt = new Date(
    Date.now() + 7 * 24 * 60 * 60 * 1000
  );

  // Database mein session create karo
  await createSession({
    userId: user.id,
    refreshTokenHash,
    expiresAt,
  });

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      platformRole: user.platform_role,
    },
    accessToken,
    refreshToken,
  };
}

export async function refreshUserSession(refreshToken: string) {
  try {
    // 1. Refresh token verify karo
    const decoded = verifyRefreshToken(refreshToken);

    // 2. Old token ka hash nikalo
    const oldTokenHash = hashToken(refreshToken);

    // 3. New tokens generate karo
    const accessToken = generateAccessToken(decoded.userId);
    const newRefreshToken = generateRefreshToken(decoded.userId);

    // 4. New refresh token ka hash
    const newTokenHash = hashToken(newRefreshToken);

    // 5. New expiry date (7 days)
    const expiresAt = new Date(
      Date.now() + 7 * 24 * 60 * 60 * 1000
    );

    // 6. Database mein old token replace karo
    const session = await rotateSessionToken({
      oldTokenHash,
      newTokenHash,
      expiresAt,
    });

    if (!session || session.userId !== decoded.userId) {
      throw new Error("INVALID_REFRESH_TOKEN");
    }

    return {
      accessToken,
      refreshToken: newRefreshToken,
    };
  } catch {
    throw new Error("INVALID_REFRESH_TOKEN");
  }
}

export async function logoutUser(refreshToken: string) {
  try {
    const tokenHash = hashToken(refreshToken);

    await revokeSessionByTokenHash(tokenHash);

    return {
      success: true,
    };
  } catch {
    throw new Error("LOGOUT_FAILED");
  }
}