import type { DbClient } from "../database/db-client.js";
import { TaskAssignee } from "../model/TaskAssignee.js";
import { type Result, ok, err } from '../utils/result.js';
import { mapError } from "../utils/prisma.errors.js";
import { prisma } from "../database/prisma.js";

export class TaskAssigneeRepository {

    private readonly prisma: DbClient;

    constructor(prisma: DbClient) {
        this.prisma = prisma;
    }

    public async save(assignee: TaskAssignee): Promise<Result<TaskAssignee, Error>> {
        try {
            const assigneeResponse = await this.prisma.taskAssignee.create({ data: assignee.toPersistence() });

            return ok(TaskAssignee.restore(assigneeResponse));
        } catch (e) {
            return err(mapError(e));
        }
    }

    public async delete(taskId: string, userId: string): Promise<Result<void, Error>> {
        try {
            await this.prisma.taskAssignee.delete({ where: { taskId_userId: { taskId, userId } } });

            return ok();
        } catch (e) {
            return err(mapError(e));
        }
    }

    public async findByTaskId(taskId: string): Promise<Result<TaskAssignee[], Error>> {
        try {
            const assigneeResponse = await this.prisma.taskAssignee.findMany({
                where: { taskId },
                orderBy: { assignedAt: 'asc' },
            });

            return ok(assigneeResponse.map((assignee) => TaskAssignee.restore(assignee)));
        } catch (e) {
            return err(mapError(e));
        }
    }

    public async findByUserId(userId: string): Promise<Result<TaskAssignee[], Error>> {
        try {
            const assigneeResponse = await this.prisma.taskAssignee.findMany({
                where: { userId },
                orderBy: { assignedAt: 'asc' },
            });

            return ok(assigneeResponse.map((assignee) => TaskAssignee.restore(assignee)));
        } catch (e) {
            return err(mapError(e));
        }
    }
}

export const taskAssigneeRepository = new TaskAssigneeRepository(prisma);
