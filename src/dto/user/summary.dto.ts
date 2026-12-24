import { z } from 'zod';

export const SummaryResponseSchema = z.object({
    monthlySeconds: z.int(),
    activeTasksSummary: z.array(z.object({
        title: z.string(),
        duaDate: z.date(),
        missingTopics: z.int(),
        totalTopics: z.int(),
        team: z.string()
    })),
    team: z.string()
});

export type SummaryResponse = z.infer<typeof SummaryResponseSchema>;
