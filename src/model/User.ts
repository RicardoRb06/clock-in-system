import { type Result, ok, err } from "../utils/result.js";
import { UserRole } from "./role.js";

export interface UserProps {
    id: string;
    name: string;
    email: string;
    registration: string;
    passwordHash: string;
    role: UserRole;
    teamId: string | null;
    mustChangePassword: boolean;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export type CreateUserInput = {
    name: string;
    email: string;
    registration: string;
    passwordHash: string;
    role?: UserRole;
    teamId?: string | null;
    now: Date;
};

export type UpdateUserProfileInput = Partial<Pick<UserProps, "name" | "email" | "registration">>;

export class User {

    private constructor(private props: UserProps) {}

    private validate(): Result<void> {
        if (this.props.name.length === 0) return err(new Error("Nome é obrigatório."));
        if (this.props.email.length === 0) return err(new Error("E-mail é obrigatório."));
        if (this.props.registration.length === 0) return err(new Error("Matrícula é obrigatória."));
        if (this.props.passwordHash.length === 0) return err(new Error("Senha é obrigatória."));
        if (this.props.role === UserRole.COORDINATOR && this.props.teamId !== null) {
            return err(new Error("Coordenador não pode estar vinculado a uma equipe."));
        }

        return ok();
    }

    static create(input: CreateUserInput): Result<User> {
        const user = new User({
            id: crypto.randomUUID(),
            name: input.name.trim(),
            email: input.email.trim(),
            registration: input.registration.trim(),
            passwordHash: input.passwordHash,
            role: input.role ?? UserRole.MEMBER,
            teamId: input.teamId ?? null,
            mustChangePassword: true,
            isActive: true,
            createdAt: input.now,
            updatedAt: input.now,
        });

        const validation = user.validate();
        if (!validation.success) return err(validation.error);

        return ok(user);
    }

    static restore(props: UserProps): User {
        return new User(props);
    }

    get id() { return this.props.id; }
    get name() { return this.props.name; }
    get email() { return this.props.email; }
    get registration() { return this.props.registration; }
    get passwordHash() { return this.props.passwordHash; }
    get role() { return this.props.role; }
    get teamId() { return this.props.teamId; }
    get mustChangePassword() { return this.props.mustChangePassword; }
    get isActive() { return this.props.isActive; }
    get createdAt() { return this.props.createdAt; }
    get updatedAt() { return this.props.updatedAt; }

    isCoordinator() {
        return this.props.role === UserRole.COORDINATOR;
    }

    updateProfile(data: UpdateUserProfileInput, now: Date): Result<void> {
        const name = data.name?.trim() ?? this.props.name;
        const email = data.email?.trim() ?? this.props.email;
        const registration = data.registration?.trim() ?? this.props.registration;

        if (name.length === 0) return err(new Error("Nome é obrigatório."));
        if (email.length === 0) return err(new Error("E-mail é obrigatório."));
        if (registration.length === 0) return err(new Error("Matrícula é obrigatória."));

        this.props.name = name;
        this.props.email = email;
        this.props.registration = registration;
        this.props.updatedAt = now;
        return ok();
    }

    changePassword(newPasswordHash: string, now: Date): Result<void> {
        if (newPasswordHash.length === 0) return err(new Error("Senha é obrigatória."));

        this.props.passwordHash = newPasswordHash;
        this.props.mustChangePassword = false;
        this.props.updatedAt = now;
        return ok();
    }

    changeRole(role: UserRole, now: Date): Result<void> {
        if (role === UserRole.COORDINATOR && this.props.teamId !== null) {
            return err(new Error("Remova o usuário da equipe antes de torna-lo coordenador"));
        }

        this.props.role = role;
        this.props.updatedAt = now;
        return ok();
    }

    joinTeam(teamId: string, now: Date): Result<void> {
        if (!this.props.isActive) return err(new Error("Usuário inativo não pode entrar em uma equipe."));
        if (this.isCoordinator()) return err(new Error("Coordenador não pode estar vinculado a uma equipe."));

        this.props.teamId = teamId;
        this.props.updatedAt = now;
        return ok();
    }

    leaveTeam(now: Date): void {
        this.props.teamId = null;
        this.props.updatedAt = now;
    }

    deactivate(now: Date): Result<void> {
        if (!this.props.isActive) return err(new Error("Usuário já está inativo."));

        this.props.isActive = false;
        this.props.updatedAt = now;
        return ok();
    }

    reactivate(now: Date): Result<void> {
        if (this.props.isActive) return err(new Error("Usuário já está ativo."));

        this.props.isActive = true;
        this.props.updatedAt = now;
        return ok();
    }

    toPersistence(): UserProps {
        return { ...this.props };
    }
}
