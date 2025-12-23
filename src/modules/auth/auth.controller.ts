import { Request, Response, NextFunction } from 'express';
import { authService } from './auth.service';
import {
  sendSuccess,
  sendCreated,
  sendBadRequest,
  sendUnauthorized,
} from '../../utils/response';
import {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
} from './auth.schema';

export class AuthController {
  async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      // Validate request body
      const validatedData = registerSchema.parse(req.body);

      // Register user
      const result = await authService.register(validatedData);

      sendCreated(res, result, 'Usuário registrado com sucesso');
    } catch (error: any) {
      if (error.name === 'ZodError') {
        sendBadRequest(res, 'Dados inválidos', error.errors);
        return;
      }
      next(error);
    }
  }

  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      // Validate request body
      const validatedData = loginSchema.parse(req.body);

      // Login user
      const result = await authService.login(validatedData);

      sendSuccess(res, result, 'Login realizado com sucesso');
    } catch (error: any) {
      if (error.name === 'ZodError') {
        sendBadRequest(res, 'Dados inválidos', error.errors);
        return;
      }

      if (error.message.includes('Email ou senha incorretos') || error.message.includes('Conta desativada')) {
        sendUnauthorized(res, error.message);
        return;
      }

      next(error);
    }
  }

  async refreshToken(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      // Validate request body
      const validatedData = refreshTokenSchema.parse(req.body);

      // Refresh token
      const result = await authService.refreshAccessToken(validatedData.refreshToken);

      sendSuccess(res, result, 'Token atualizado com sucesso');
    } catch (error: any) {
      if (error.name === 'ZodError') {
        sendBadRequest(res, 'Dados inválidos', error.errors);
        return;
      }

      if (error.message.includes('Refresh token')) {
        sendUnauthorized(res, error.message);
        return;
      }

      next(error);
    }
  }

  async logout(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      // Validate request body
      const validatedData = refreshTokenSchema.parse(req.body);

      // Logout user
      await authService.logout(validatedData.refreshToken);

      sendSuccess(res, null, 'Logout realizado com sucesso');
    } catch (error: any) {
      if (error.name === 'ZodError') {
        sendBadRequest(res, 'Dados inválidos', error.errors);
        return;
      }
      next(error);
    }
  }
}

export const authController = new AuthController();
