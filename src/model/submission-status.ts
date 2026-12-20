import { type Result, err, ok } from '../utils/result.js';

export const SubmissionStatus = {
    PENDING: "PENDING",
    CONFIRMED: "CONFIRMED",
    REJECTED: "REJECTED",
    CANCELED: "CANCELED",
} as const;

export type SubmissionStatus = typeof SubmissionStatus[keyof typeof SubmissionStatus];

export function isSubmissionStatus(value: string): value is SubmissionStatus {
    return (Object.values(SubmissionStatus) as string[]).includes(value);
}

export function toSubmissionStatus(value: string): Result<SubmissionStatus, Error> {
    const normalized = value.trim().toUpperCase();

    if (!isSubmissionStatus(normalized)) {
        return err(new Error("Status de envio inexistente no sistema"));
    }

    return ok(normalized);
}
