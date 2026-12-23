import { z } from 'zod';

export const LoginRequestSchema = z.object({
    email: z.email(),
    password: z.string()
        .min(1, "A senha é obrigatória"),
});

export const LoginResponseSchema = z.object({
    token: z.string()
});

export type LoginRequest = z.infer<typeof LoginRequestSchema>;
export type LoginResponse = z.infer<typeof LoginResponseSchema>;
