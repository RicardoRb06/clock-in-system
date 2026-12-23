import { z } from 'zod';
import { UserRole } from '../../model/role.js';

export const RegisterRequestSchema = z.object({
    name: z.string()
        .min(1, "O nome é obrigatório"),
    email: z.email(),
    registration: z.string()
        .trim()
        .length(10, "A matrícula deve ter 10 caracteres"),
    role: z.enum(UserRole, "Cargo inexistente no sistema").nullable(),
    teamId: z.uuid().nullable()
});

export type RegisterRequest = z.infer<typeof RegisterRequestSchema>;