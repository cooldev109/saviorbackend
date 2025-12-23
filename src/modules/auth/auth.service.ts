import { eq } from 'drizzle-orm';
import db from '../../config/database';
import { users, refreshTokens } from '../../db/schema';
import { hashPassword, comparePassword } from '../../utils/hash';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  getTokenExpirationDate,
} from '../../utils/jwt';
import {
  RegisterRequest,
  LoginRequest,
  AuthResponse,
  TokenPayload,
} from './auth.types';
import { env } from '../../config/env';

export class AuthService {
  async register(data: RegisterRequest): Promise<AuthResponse> {
    // Check if email already exists
    const existingEmail = await db
      .select()
      .from(users)
      .where(eq(users.email, data.email))
      .limit(1);

    if (existingEmail.length > 0) {
      throw new Error('Email já está em uso');
    }

    // Check if username already exists
    const existingUsername = await db
      .select()
      .from(users)
      .where(eq(users.username, data.username))
      .limit(1);

    if (existingUsername.length > 0) {
      throw new Error('Nome de usuário já está em uso');
    }

    // Hash password
    const hashedPassword = await hashPassword(data.password);

    // Create user
    const [newUser] = await db
      .insert(users)
      .values({
        email: data.email,
        username: data.username,
        passwordHash: hashedPassword,
        firstName: data.firstName,
        lastName: data.lastName,
      })
      .returning();

    // Generate tokens
    const tokenPayload: TokenPayload = {
      userId: newUser.id,
      email: newUser.email,
      username: newUser.username,
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    // Store refresh token
    const expiresAt = getTokenExpirationDate(env.JWT_REFRESH_EXPIRES_IN);
    await db.insert(refreshTokens).values({
      userId: newUser.id,
      token: refreshToken,
      expiresAt,
    });

    return {
      user: {
        id: newUser.id,
        email: newUser.email,
        username: newUser.username,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        avatarUrl: newUser.avatarUrl,
        isVerified: newUser.isVerified,
      },
      token: accessToken,
      refreshToken,
    };
  }

  async login(data: LoginRequest): Promise<AuthResponse> {
    // Find user by email
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, data.email))
      .limit(1);

    if (!user) {
      throw new Error('Email ou senha incorretos');
    }

    // Check if user is soft deleted
    if (user.deletedAt) {
      throw new Error('Conta desativada');
    }

    // Verify password
    const isPasswordValid = await comparePassword(data.password, user.passwordHash);

    if (!isPasswordValid) {
      throw new Error('Email ou senha incorretos');
    }

    // Generate tokens
    const tokenPayload: TokenPayload = {
      userId: user.id,
      email: user.email,
      username: user.username,
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    // Store refresh token
    const expiresAt = getTokenExpirationDate(env.JWT_REFRESH_EXPIRES_IN);
    await db.insert(refreshTokens).values({
      userId: user.id,
      token: refreshToken,
      expiresAt,
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        avatarUrl: user.avatarUrl,
        isVerified: user.isVerified,
      },
      token: accessToken,
      refreshToken,
    };
  }

  async refreshAccessToken(token: string): Promise<{ token: string }> {
    // Verify refresh token
    const payload = verifyRefreshToken(token);

    // Check if token exists in database
    const [storedToken] = await db
      .select()
      .from(refreshTokens)
      .where(eq(refreshTokens.token, token))
      .limit(1);

    if (!storedToken) {
      throw new Error('Refresh token inválido');
    }

    // Check if token is expired
    if (new Date() > storedToken.expiresAt) {
      // Delete expired token
      await db.delete(refreshTokens).where(eq(refreshTokens.id, storedToken.id));
      throw new Error('Refresh token expirado');
    }

    // Generate new access token
    const tokenPayload: TokenPayload = {
      userId: payload.userId,
      email: payload.email,
      username: payload.username,
    };

    const accessToken = generateAccessToken(tokenPayload);

    return { token: accessToken };
  }

  async logout(token: string): Promise<void> {
    // Delete refresh token from database
    await db.delete(refreshTokens).where(eq(refreshTokens.token, token));
  }
}

export const authService = new AuthService();
