import { Response } from 'express';

interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message: string;
  error?: any;
}

export const sendSuccess = <T>(
  res: Response,
  data: T,
  message: string = 'Operação realizada com sucesso',
  statusCode: number = 200
): Response => {
  const response: ApiResponse<T> = {
    success: true,
    data,
    message,
  };
  return res.status(statusCode).json(response);
};

export const sendError = (
  res: Response,
  message: string = 'Ocorreu um erro',
  statusCode: number = 500,
  error?: any
): Response => {
  const response: ApiResponse = {
    success: false,
    message,
    error: process.env.NODE_ENV === 'development' ? error : undefined,
  };
  return res.status(statusCode).json(response);
};

export const sendCreated = <T>(
  res: Response,
  data: T,
  message: string = 'Criado com sucesso'
): Response => {
  return sendSuccess(res, data, message, 201);
};

export const sendBadRequest = (
  res: Response,
  message: string = 'Requisição inválida',
  error?: any
): Response => {
  return sendError(res, message, 400, error);
};

export const sendUnauthorized = (
  res: Response,
  message: string = 'Não autorizado'
): Response => {
  return sendError(res, message, 401);
};

export const sendForbidden = (
  res: Response,
  message: string = 'Acesso proibido'
): Response => {
  return sendError(res, message, 403);
};

export const sendNotFound = (
  res: Response,
  message: string = 'Recurso não encontrado'
): Response => {
  return sendError(res, message, 404);
};
