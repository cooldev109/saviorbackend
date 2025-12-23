import { z } from 'zod';

export const registerSchema = z.object({
  email: z
    .string({ required_error: 'Email é obrigatório' })
    .email('Email inválido')
    .toLowerCase(),
  username: z
    .string({ required_error: 'Nome de usuário é obrigatório' })
    .min(3, 'Nome de usuário deve ter no mínimo 3 caracteres')
    .max(100, 'Nome de usuário deve ter no máximo 100 caracteres')
    .regex(/^[a-zA-Z0-9_]+$/, 'Nome de usuário deve conter apenas letras, números e underscore'),
  password: z
    .string({ required_error: 'Senha é obrigatória' })
    .min(8, 'Senha deve ter no mínimo 8 caracteres')
    .regex(/[A-Z]/, 'Senha deve conter pelo menos uma letra maiúscula')
    .regex(/[0-9]/, 'Senha deve conter pelo menos um número')
    .regex(/[^A-Za-z0-9]/, 'Senha deve conter pelo menos um caractere especial'),
  firstName: z.string().max(100, 'Nome deve ter no máximo 100 caracteres').optional(),
  lastName: z.string().max(100, 'Sobrenome deve ter no máximo 100 caracteres').optional(),
});

export const loginSchema = z.object({
  email: z
    .string({ required_error: 'Email é obrigatório' })
    .email('Email inválido')
    .toLowerCase(),
  password: z.string({ required_error: 'Senha é obrigatória' }),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string({ required_error: 'Refresh token é obrigatório' }),
});

export const forgotPasswordSchema = z.object({
  email: z
    .string({ required_error: 'Email é obrigatório' })
    .email('Email inválido')
    .toLowerCase(),
});

export const resetPasswordSchema = z.object({
  token: z.string({ required_error: 'Token é obrigatório' }),
  newPassword: z
    .string({ required_error: 'Nova senha é obrigatória' })
    .min(8, 'Senha deve ter no mínimo 8 caracteres')
    .regex(/[A-Z]/, 'Senha deve conter pelo menos uma letra maiúscula')
    .regex(/[0-9]/, 'Senha deve conter pelo menos um número')
    .regex(/[^A-Za-z0-9]/, 'Senha deve conter pelo menos um caractere especial'),
});
