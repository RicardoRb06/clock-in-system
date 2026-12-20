import { type Result, err, ok } from '../utils/result.js';

export const AuditAction = {
    CREATE: "CREATE",
    UPDATE: "UPDATE",
    DEACTIVATE: "DEACTIVATE",
    REACTIVATE: "REACTIVATE",
    DELETE: "DELETE",
    REVOKE: "REVOKE",
} as const;

export type AuditAction = typeof AuditAction[keyof typeof AuditAction];

export function isAuditAction(value: string): value is AuditAction {
    return (Object.values(AuditAction) as string[]).includes(value);
}

export function toAuditAction(value: string): Result<AuditAction, Error> {
    const normalized = value.trim().toUpperCase();

    if (!isAuditAction(normalized)) {
        return err(new Error("Ação de auditoria inexistente no sistema"));
    }

    return ok(normalized);
}
