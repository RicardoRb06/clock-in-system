import { type Result, ok, err } from "../utils/result.js";

export interface TeamProps {
    id: string;
    name: string;
    managerId: string | null;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export type CreateTeamInput = {
    name: string;
    managerId?: string | null;
    now: Date;
};

export class Team {

    private constructor(private props: TeamProps) {}

    private validate(): Result<void> {
        if (this.props.name.length === 0) return err(new Error("Nome da equipe é obrigatório."));

        return ok();
    }

    static create(input: CreateTeamInput): Result<Team> {
        const team = new Team({
            id: crypto.randomUUID(),
            name: input.name.trim(),
            managerId: input.managerId ?? null,
            isActive: true,
            createdAt: input.now,
            updatedAt: input.now,
        });

        const validation = team.validate();
        if (!validation.success) return err(validation.error);

        return ok(team);
    }

    static restore(props: TeamProps): Team {
        return new Team(props);
    }

    get id() { return this.props.id; }
    get name() { return this.props.name; }
    get managerId() { return this.props.managerId; }
    get isActive() { return this.props.isActive; }
    get createdAt() { return this.props.createdAt; }
    get updatedAt() { return this.props.updatedAt; }

    rename(name: string, now: Date): Result<void> {
        const trimmed = name.trim();
        if (trimmed.length === 0) return err(new Error("Nome da equipe é obrigatório."));

        this.props.name = trimmed;
        this.props.updatedAt = now;
        return ok();
    }

    assignManager(userId: string, now: Date): Result<void> {
        if (!this.props.isActive) return err(new Error("Equipe inativa não pode receber gerente."));

        this.props.managerId = userId;
        this.props.updatedAt = now;
        return ok();
    }

    removeManager(now: Date): void {
        this.props.managerId = null;
        this.props.updatedAt = now;
    }

    deactivate(now: Date): Result<void> {
        if (!this.props.isActive) return err(new Error("Equipe já está inativa."));

        this.props.isActive = false;
        this.props.updatedAt = now;
        return ok();
    }

    reactivate(now: Date): Result<void> {
        if (this.props.isActive) return err(new Error("Equipe já está ativa."));

        this.props.isActive = true;
        this.props.updatedAt = now;
        return ok();
    }

    toPersistence(): TeamProps {
        return { ...this.props };
    }
}
