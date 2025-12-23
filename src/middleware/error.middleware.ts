import { Request, Response, NextFunction } from 'express';
import { sendError } from '../utils/response';

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  console.error('Error:', err);

  // Handle different types of errors
  if (err.name === 'ValidationError') {
    sendError(res, 'Erro de validação', 400, err.message);
    return;
  }

  if (err.name === 'UnauthorizedError') {
    sendError(res, 'Não autorizado', 401, err.message);
    return;
  }

  if (err.name === 'JsonWebTokenError') {
    sendError(res, 'Token inválido', 401, err.message);
    return;
  }

  if (err.name === 'TokenExpiredError') {
    sendError(res, 'Token expirado', 401, err.message);
    return;
  }

  // Default error
  sendError(res, 'Erro interno do servidor', 500, err.message);
};

// 404 handler
export const notFoundHandler = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  sendError(res, 'Rota não encontrada', 404);
};
