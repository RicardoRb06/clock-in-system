import { type Result, err, ok } from '../utils/result.js';

export const TopicStatus = {
    PENDING: "PENDING",
    AWAITING_CONFIRMATION: "AWAITING_CONFIRMATION",
    CONFIRMED: "CONFIRMED",
} as const;

export type TopicStatus = typeof TopicStatus[keyof typeof TopicStatus];

export function isTopicStatus(value: string): value is TopicStatus {
    return (Object.values(TopicStatus) as string[]).includes(value);
}

export function toTopicStatus(value: string): Result<TopicStatus, Error> {
    const normalized = value.trim().toUpperCase();

    if (!isTopicStatus(normalized)) {
        return err(new Error("Status de tópico inexistente no sistema"));
    }

    return ok(normalized);
}
