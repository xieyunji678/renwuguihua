import bcrypt from 'bcrypt';
import { Prisma } from '@prisma/client';
import { prisma } from '../config';
import { JWTService } from '../config/jwt';
import { redisClient } from '../config/redis';
import logger from '../utils/logger';
import { AppError } from '../middleware/error.middleware';

interface RegisterData {
  email: string;
  username: string;
  password: string;
}

interface LoginData {
  email: string;
  password: string;
}

interface AuthResponse {
  user: {
    id: string;
    email: string;
    username: string;
    avatar?: string | null;
    bio?: string | null;
    createdAt: Date;
  };
  accessToken: string;
  refreshToken: string;
}

class AuthService {
  /**
   * Register a new user
   */
  async register(data: RegisterData): Promise<AuthResponse> {
    const { email, username, password } = data;

    try {
      // Check if user already exists
      const existingUser = await prisma.user.findFirst({
        where: {
          OR: [{ email }, { username }],
        },
      });

      if (existingUser) {
        if (existingUser.email === email) {
          throw new AppError('该邮箱已被注册', 409);
        }
        if (existingUser.username === username) {
          throw new AppError('该用户名已被使用', 409);
        }
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create user
      const user = await prisma.user.create({
        data: {
          email,
          username,
          password: hashedPassword,
        },
        select: {
          id: true,
          email: true,
          username: true,
          avatar: true,
          bio: true,
          createdAt: true,
        },
      });

      // Generate tokens
      const tokenPayload = {
        userId: user.id,
        email: user.email,
        username: user.username,
      };

      const { accessToken, refreshToken } = JWTService.generateTokenPair(tokenPayload);

      // Store refresh token in Redis
      const refreshTokenExpiry = JWTService.getRefreshTokenExpiry();
      await redisClient.set(
        `refresh_token:${user.id}`,
        refreshToken,
        refreshTokenExpiry
      );

      // Store session in database
      const expiresAt = new Date(Date.now() + refreshTokenExpiry * 1000);
      await prisma.session.create({
        data: {
          userId: user.id,
          refreshToken,
          expiresAt,
        },
      });

      logger.info(`New user registered: ${user.email}`);

      return {
        user: {
          ...user,
          createdAt: user.createdAt,
        },
        accessToken,
        refreshToken,
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error('Error in register:', error);
      throw new AppError('注册失败，请稍后重试', 500);
    }
  }

  /**
   * Login user
   */
  async login(data: LoginData): Promise<AuthResponse> {
    const { email, password } = data;

    try {
      // Find user by email
      const user = await prisma.user.findUnique({
        where: { email },
      });

      if (!user) {
        throw new AppError('邮箱或密码错误', 401);
      }

      // Verify password
      const isPasswordValid = await bcrypt.compare(password, user.password);

      if (!isPasswordValid) {
        throw new AppError('邮箱或密码错误', 401);
      }

      // Generate tokens
      const tokenPayload = {
        userId: user.id,
        email: user.email,
        username: user.username,
      };

      const { accessToken, refreshToken } = JWTService.generateTokenPair(tokenPayload);

      // Store refresh token in Redis
      const refreshTokenExpiry = JWTService.getRefreshTokenExpiry();
      await redisClient.set(
        `refresh_token:${user.id}`,
        refreshToken,
        refreshTokenExpiry
      );

      // Store session in database
      const expiresAt = new Date(Date.now() + refreshTokenExpiry * 1000);
      await prisma.session.create({
        data: {
          userId: user.id,
          refreshToken,
          expiresAt,
        },
      });

      logger.info(`User logged in: ${user.email}`);

      // Return user without password
      const { password: _, ...userWithoutPassword } = user;

      return {
        user: userWithoutPassword,
        accessToken,
        refreshToken,
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error('Error in login:', error);
      throw new AppError('登录失败，请稍后重试', 500);
    }
  }

  /**
   * Refresh access token
   */
  async refreshAccessToken(refreshToken: string): Promise<{ accessToken: string }> {
    try {
      // Verify refresh token
      const decoded = JWTService.verifyRefreshToken(refreshToken);

      // Check if refresh token exists in Redis
      const storedToken = await redisClient.get(`refresh_token:${decoded.userId}`);

      if (storedToken !== refreshToken) {
        throw new AppError('无效的刷新令牌', 401);
      }

      // Check if session exists in database
      const session = await prisma.session.findUnique({
        where: { refreshToken },
      });

      if (!session || session.expiresAt < new Date()) {
        // Delete expired session
        if (session) {
          await prisma.session.delete({
            where: { id: session.id },
          });
        }
        throw new AppError('刷新令牌已过期', 401);
      }

      // Get user info
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        select: {
          id: true,
          email: true,
          username: true,
        },
      });

      if (!user) {
        throw new AppError('用户不存在', 404);
      }

      // Generate new access token
      const accessToken = JWTService.generateAccessToken({
        userId: user.id,
        email: user.email,
        username: user.username,
      });

      return { accessToken };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error('Error in refreshAccessToken:', error);
      throw new AppError('刷新令牌失败，请重新登录', 401);
    }
  }

  /**
   * Logout user
   */
  async logout(userId: string, refreshToken?: string): Promise<void> {
    try {
      // Delete refresh token from Redis
      await redisClient.del(`refresh_token:${userId}`);

      // Delete session from database if refresh token provided
      if (refreshToken) {
        await prisma.session.deleteMany({
          where: {
            userId,
            refreshToken,
          },
        });
      } else {
        // Delete all sessions for user
        await prisma.session.deleteMany({
          where: { userId },
        });
      }

      logger.info(`User logged out: ${userId}`);
    } catch (error) {
      logger.error('Error in logout:', error);
      throw new AppError('登出失败', 500);
    }
  }

  /**
   * Get current user info
   */
  async getCurrentUser(userId: string) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          email: true,
          username: true,
          avatar: true,
          bio: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      if (!user) {
        throw new AppError('用户不存在', 404);
      }

      return user;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error('Error in getCurrentUser:', error);
      throw new AppError('获取用户信息失败', 500);
    }
  }

  /**
   * Update user profile
   */
  async updateProfile(userId: string, data: Prisma.UserUpdateInput) {
    try {
      // Don't allow updating email or password through this method
      const { email, password, ...updateData } = data as any;

      const user = await prisma.user.update({
        where: { id: userId },
        data: updateData,
        select: {
          id: true,
          email: true,
          username: true,
          avatar: true,
          bio: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      logger.info(`User profile updated: ${userId}`);

      return user;
    } catch (error) {
      logger.error('Error in updateProfile:', error);
      throw new AppError('更新个人资料失败', 500);
    }
  }

  /**
   * Change password
   */
  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    try {
      // Get user with password
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          password: true,
        },
      });

      if (!user) {
        throw new AppError('用户不存在', 404);
      }

      // Verify current password
      const isPasswordValid = await bcrypt.compare(currentPassword, user.password);

      if (!isPasswordValid) {
        throw new AppError('当前密码错误', 401);
      }

      // Hash new password
      const hashedPassword = await bcrypt.hash(newPassword, 10);

      // Update password
      await prisma.user.update({
        where: { id: userId },
        data: {
          password: hashedPassword,
        },
      });

      // Logout from all sessions
      await this.logout(userId);

      logger.info(`Password changed for user: ${userId}`);
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error('Error in changePassword:', error);
      throw new AppError('修改密码失败', 500);
    }
  }
}

export default new AuthService();
