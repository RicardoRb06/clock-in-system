import { type Result, err, ok } from '../utils/result.js';

export const AuditEntity = {
    USER: "USER",
    TEAM: "TEAM",
    TASK: "TASK",
    TIME_CLOCK_TERMINAL: "TIME_CLOCK_TERMINAL",
} as const;

export type AuditEntity = typeof AuditEntity[keyof typeof AuditEntity];

export function isAuditEntity(value: string): value is AuditEntity {
    return (Object.values(AuditEntity) as string[]).includes(value);
}

export function toAuditEntity(value: string): Result<AuditEntity, Error> {
    const normalized = value.trim().toUpperCase();

    if (!isAuditEntity(normalized)) {
        return err(new Error("Entidade de auditoria inexistente no sistema"));
    }

    return ok(normalized);
}
