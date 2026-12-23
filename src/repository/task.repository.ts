import type { DbClient } from "../database/db-client.js";
import { Task } from "../model/Task.js";
import { type Result, ok, err } from '../utils/result.js';
import { mapError } from "../utils/prisma.errors.js";
import { prisma } from "../database/prisma.js";

export class TaskRepository {

    private readonly prisma: DbClient;

    constructor(prisma: DbClient) {
        this.prisma = prisma;
    }

    public async save(task: Task): Promise<Result<Task, Error>> {
        try {
            const taskResponse = await this.prisma.task.create({ data: task.toPersistence() });

            return ok(Task.restore(taskResponse));
        } catch (e) {
            return err(mapError(e));
        }
    }

    public async update(task: Task): Promise<Result<Task, Error>> {
        try {
            const { id, createdAt, ...data } = task.toPersistence();
            const taskResponse = await this.prisma.task.update({ where: { id }, data });

            return ok(Task.restore(taskResponse));
        } catch (e) {
            return err(mapError(e));
        }
    }

    public async findById(id: string): Promise<Result<Task | null, Error>> {
        try {
            const taskResponse = await this.prisma.task.findUnique({ where: { id } });

            return ok(taskResponse ? Task.restore(taskResponse) : null);
        } catch (e) {
            return err(mapError(e));
        }
    }

    public async findByTeamId(teamId: string, includeDeleted: boolean = false): Promise<Result<Task[], Error>> {
        try {
            const taskResponse = await this.prisma.task.findMany({
                where: includeDeleted ? { teamId } : { teamId, isDeleted: false },
                orderBy: { createdAt: 'desc' },
            });

            return ok(taskResponse.map((task) => Task.restore(task)));
        } catch (e) {
            return err(mapError(e));
        }
    }

    public async findByAssignee(userId: string, includeDeleted: boolean = false): Promise<Result<Task[], Error>> {
        try {
            const assigneeFilter = { assignees: { some: { userId } } };
            const taskResponse = await this.prisma.task.findMany({
                where: includeDeleted ? assigneeFilter : { ...assigneeFilter, isDeleted: false },
                orderBy: { createdAt: 'desc' },
            });

            return ok(taskResponse.map((task) => Task.restore(task)));
        } catch (e) {
            return err(mapError(e));
        }
    }
}

export const taskRepository = new TaskRepository(prisma);
