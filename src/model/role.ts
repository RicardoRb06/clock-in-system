import { type Result, err, ok } from '../utils/result.js';

export const UserRole = {
    MEMBER: "MEMBER",
    GENERAL_MANAGER: "GENERAL_MANAGER",
    COORDINATOR: "COORDINATOR",
} as const;

export type UserRole = typeof UserRole[keyof typeof UserRole];

export function isUserRole(value: string): value is UserRole {
    return (Object.values(UserRole) as string[]).includes(value);
}

export function toUserRole(value: string): Result<UserRole, Error> {
    const normalized = value.trim().toUpperCase();

    if (!isUserRole(normalized)) {
        return err(new Error("Cargo inexistente no sistema"));
    }

    return ok(normalized);
}