import { type Result, ok, err } from "../utils/result.js";

export interface TaskAssigneeProps {
    taskId: string;
    userId: string;
    assignedBy: string;
    assignedAt: Date;
}

export type CreateTaskAssigneeInput = {
    taskId: string;
    userId: string;
    assignedBy: string;
    now: Date;
};

export class TaskAssignee {

    private constructor(private readonly props: TaskAssigneeProps) {}

    private validate(): Result<void> {
        if (this.props.taskId.length === 0) return err(new Error("Tarefa é obrigatória."));
        if (this.props.userId.length === 0) return err(new Error("Membro delegado é obrigatório."));
        if (this.props.assignedBy.length === 0) return err(new Error("Responsável pela delegação é obrigatório."));

        return ok();
    }

    static create(input: CreateTaskAssigneeInput): Result<TaskAssignee> {
        const assignee = new TaskAssignee({
            taskId: input.taskId,
            userId: input.userId,
            assignedBy: input.assignedBy,
            assignedAt: input.now,
        });

        const validation = assignee.validate();
        if (!validation.success) return err(validation.error);

        return ok(assignee);
    }

    static restore(props: TaskAssigneeProps): TaskAssignee {
        return new TaskAssignee(props);
    }

    get taskId() { return this.props.taskId; }
    get userId() { return this.props.userId; }
    get assignedBy() { return this.props.assignedBy; }
    get assignedAt() { return this.props.assignedAt; }

    toPersistence(): TaskAssigneeProps {
        return { ...this.props };
    }
}
