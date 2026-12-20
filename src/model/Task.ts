import { type Result, ok, err } from "../utils/result.js";

const BRASILIA_UTC_OFFSET_HOURS = 3;

export interface TaskProps {
    id: string;
    teamId: string;
    title: string;
    description: string | null;
    dueDate: Date | null;
    createdBy: string;
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export type CreateTaskInput = {
    teamId: string;
    title: string;
    description?: string | null;
    dueDate?: Date | null;
    createdBy: string;
    now: Date;
};

export type UpdateTaskInput = {
    title?: string;
    description?: string | null;
    dueDate?: Date | null;
};

export class Task {

    private constructor(private props: TaskProps) {}

    private validate(): Result<void> {
        if (this.props.teamId.length === 0) return err(new Error("Equipe da tarefa é obrigatória."));
        if (this.props.title.length === 0) return err(new Error("Título da tarefa é obrigatório."));
        if (this.props.createdBy.length === 0) return err(new Error("Criador da tarefa é obrigatório."));

        return ok();
    }

    static create(input: CreateTaskInput): Result<Task> {
        const task = new Task({
            id: crypto.randomUUID(),
            teamId: input.teamId,
            title: input.title.trim(),
            description: input.description?.trim() || null,
            dueDate: input.dueDate ?? null,
            createdBy: input.createdBy,
            isDeleted: false,
            createdAt: input.now,
            updatedAt: input.now,
        });

        const validation = task.validate();
        if (!validation.success) return err(validation.error);

        return ok(task);
    }

    static restore(props: TaskProps): Task {
        return new Task(props);
    }

    get id() { return this.props.id; }
    get teamId() { return this.props.teamId; }
    get title() { return this.props.title; }
    get description() { return this.props.description; }
    get dueDate() { return this.props.dueDate; }
    get createdBy() { return this.props.createdBy; }
    get isDeleted() { return this.props.isDeleted; }
    get createdAt() { return this.props.createdAt; }
    get updatedAt() { return this.props.updatedAt; }

    update(data: UpdateTaskInput, now: Date): Result<void> {
        if (this.props.isDeleted) return err(new Error("Tarefa excluída não pode ser alterada."));

        const title = data.title?.trim() ?? this.props.title;
        if (title.length === 0) return err(new Error("Título da tarefa é obrigatório."));

        this.props.title = title;
        if (data.description !== undefined) this.props.description = data.description?.trim() || null;
        if (data.dueDate !== undefined) this.props.dueDate = data.dueDate;
        this.props.updatedAt = now;
        return ok();
    }

    delete(now: Date): Result<void> {
        if (this.props.isDeleted) return err(new Error("Tarefa já foi excluída."));

        this.props.isDeleted = true;
        this.props.updatedAt = now;
        return ok();
    }

    isPastDue(now: Date): boolean {
        if (this.props.dueDate === null) return false;

        const due = this.props.dueDate;
        const deadline = Date.UTC(
            due.getUTCFullYear(),
            due.getUTCMonth(),
            due.getUTCDate() + 1,
            BRASILIA_UTC_OFFSET_HOURS,
        );

        return now.getTime() >= deadline;
    }

    toPersistence(): TaskProps {
        return { ...this.props };
    }
}
