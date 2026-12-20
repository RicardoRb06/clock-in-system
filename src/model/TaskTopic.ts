import { type Result, ok, err } from "../utils/result.js";
import { TopicStatus } from "./topic-status.js";

export interface TaskTopicProps {
    id: string;
    taskId: string;
    title: string;
    description: string | null;
    position: number;
    assigneeId: string;
    status: TopicStatus;
}

export type CreateTaskTopicInput = {
    taskId: string;
    title: string;
    description?: string | null;
    position: number;
    assigneeId: string;
};

export type UpdateTaskTopicInput = {
    title?: string;
    description?: string | null;
};

export class TaskTopic {

    private constructor(private props: TaskTopicProps) {}

    private validate(): Result<void> {
        if (this.props.taskId.length === 0) return err(new Error("Tarefa do tópico é obrigatória."));
        if (this.props.title.length === 0) return err(new Error("Título do tópico é obrigatório."));
        if (this.props.assigneeId.length === 0) return err(new Error("Responsável pelo tópico é obrigatório."));
        if (!Number.isInteger(this.props.position) || this.props.position < 0) {
            return err(new Error("Posição do tópico deve ser um inteiro maior ou igual a zero."));
        }

        return ok();
    }

    static create(input: CreateTaskTopicInput): Result<TaskTopic> {
        const topic = new TaskTopic({
            id: crypto.randomUUID(),
            taskId: input.taskId,
            title: input.title.trim(),
            description: input.description?.trim() || null,
            position: input.position,
            assigneeId: input.assigneeId,
            status: TopicStatus.PENDING,
        });

        const validation = topic.validate();
        if (!validation.success) return err(validation.error);

        return ok(topic);
    }

    static restore(props: TaskTopicProps): TaskTopic {
        return new TaskTopic(props);
    }

    get id() { return this.props.id; }
    get taskId() { return this.props.taskId; }
    get title() { return this.props.title; }
    get description() { return this.props.description; }
    get position() { return this.props.position; }
    get assigneeId() { return this.props.assigneeId; }
    get status() { return this.props.status; }

    update(data: UpdateTaskTopicInput): Result<void> {
        const title = data.title?.trim() ?? this.props.title;
        if (title.length === 0) return err(new Error("Título do tópico é obrigatório."));

        this.props.title = title;
        if (data.description !== undefined) this.props.description = data.description?.trim() || null;
        return ok();
    }

    move(position: number): Result<void> {
        if (!Number.isInteger(position) || position < 0) {
            return err(new Error("Posição do tópico deve ser um inteiro maior ou igual a zero."));
        }

        this.props.position = position;
        return ok();
    }

    reassign(assigneeId: string): Result<void> {
        if (this.props.status === TopicStatus.CONFIRMED) {
            return err(new Error("Tópico confirmado não pode trocar de responsável."));
        }
        if (assigneeId.length === 0) return err(new Error("Responsável pelo tópico é obrigatório."));

        this.props.assigneeId = assigneeId;
        return ok();
    }

    mark(userId: string): Result<void> {
        if (userId !== this.props.assigneeId) return err(new Error("Somente o responsável pode marcar o tópico."));
        if (this.props.status !== TopicStatus.PENDING) return err(new Error("Tópico não está pendente."));

        this.props.status = TopicStatus.AWAITING_CONFIRMATION;
        return ok();
    }

    confirm(): Result<void> {
        if (this.props.status !== TopicStatus.AWAITING_CONFIRMATION) {
            return err(new Error("Tópico não está aguardando confirmação."));
        }

        this.props.status = TopicStatus.CONFIRMED;
        return ok();
    }

    returnToPending(): Result<void> {
        if (this.props.status !== TopicStatus.AWAITING_CONFIRMATION) {
            return err(new Error("Tópico não está aguardando confirmação."));
        }

        this.props.status = TopicStatus.PENDING;
        return ok();
    }

    toPersistence(): TaskTopicProps {
        return { ...this.props };
    }
}
