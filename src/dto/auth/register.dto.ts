import { z } from 'zod';

export const RegisterRequestSchema = z.object({
    name: z.string()
        .min(1, "O nome é obrigatório"),
    password: z.string()
        .min(8, "A senha deve ter no mínimo 8 caracteres")
        .max(64, "A senha deve ter no máximo 64 caracteres")
});

export const RegisterResponseSchema = z.object({
    token: z.string()
});

export type RegisterRequest = z.infer<typeof RegisterRequestSchema>;
export type RegisterResponse = z.infer<typeof RegisterResponseSchema>;
