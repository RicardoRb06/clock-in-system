import { z } from 'zod';

export const MeResponseSchema = z.object({
    name: z.string(),
    role: z.string(), 
    teamId: z.string().nullable(),
    mustChangePassword: z.boolean()
});

export type MeResponse = z.infer<typeof MeResponseSchema>;
