import type { DbClient } from "../database/db-client.js";
import { TaskTopic } from "../model/TaskTopic.js";
import { TopicStatus } from "../model/topic-status.js";
import { type Result, ok, err } from '../utils/result.js';
import { mapError } from "../utils/prisma.errors.js";
import { prisma } from "../database/prisma.js";

export type TopicStatusCount = Record<TopicStatus, number>;

function emptyStatusCount(): TopicStatusCount {
    return { [TopicStatus.PENDING]: 0, [TopicStatus.AWAITING_CONFIRMATION]: 0, [TopicStatus.CONFIRMED]: 0 };
}

export class TaskTopicRepository {

    private readonly prisma: DbClient;

    constructor(prisma: DbClient) {
        this.prisma = prisma;
    }

    public async save(topic: TaskTopic): Promise<Result<TaskTopic, Error>> {
        try {
            const topicResponse = await this.prisma.taskTopic.create({ data: topic.toPersistence() });

            return ok(TaskTopic.restore(topicResponse));
        } catch (e) {
            return err(mapError(e));
        }
    }

    public async update(topic: TaskTopic): Promise<Result<TaskTopic, Error>> {
        try {
            const { id, ...data } = topic.toPersistence();
            const topicResponse = await this.prisma.taskTopic.update({ where: { id }, data });

            return ok(TaskTopic.restore(topicResponse));
        } catch (e) {
            return err(mapError(e));
        }
    }

    public async delete(id: string): Promise<Result<void, Error>> {
        try {
            await this.prisma.taskTopic.delete({ where: { id } });

            return ok();
        } catch (e) {
            return err(mapError(e));
        }
    }

    public async findById(id: string): Promise<Result<TaskTopic | null, Error>> {
        try {
            const topicResponse = await this.prisma.taskTopic.findUnique({ where: { id } });

            return ok(topicResponse ? TaskTopic.restore(topicResponse) : null);
        } catch (e) {
            return err(mapError(e));
        }
    }

    public async findByTaskId(taskId: string): Promise<Result<TaskTopic[], Error>> {
        try {
            const topicResponse = await this.prisma.taskTopic.findMany({
                where: { taskId },
                orderBy: { position: 'asc' },
            });

            return ok(topicResponse.map((topic) => TaskTopic.restore(topic)));
        } catch (e) {
            return err(mapError(e));
        }
    }

    public async countByAssigneeInTask(taskId: string, assigneeId: string): Promise<Result<number, Error>> {
        try {
            const count = await this.prisma.taskTopic.count({ where: { taskId, assigneeId } });

            return ok(count);
        } catch (e) {
            return err(mapError(e));
        }
    }

    public async countByStatusInTask(taskId: string): Promise<Result<TopicStatusCount, Error>> {
        try {
            const rows = await this.prisma.taskTopic.groupBy({
                by: ['status'],
                where: { taskId },
                _count: { _all: true },
            });

            const count = emptyStatusCount();
            for (const row of rows) {
                count[row.status] = row._count._all;
            }

            return ok(count);
        } catch (e) {
            return err(mapError(e));
        }
    }

    public async countByStatusForTasks(taskIds: string[]): Promise<Result<Map<string, TopicStatusCount>, Error>> {
        try {
            const counts = new Map<string, TopicStatusCount>(taskIds.map((taskId) => [taskId, emptyStatusCount()]));

            if (taskIds.length === 0) {
                return ok(counts);
            }

            const rows = await this.prisma.taskTopic.groupBy({
                by: ['taskId', 'status'],
                where: { taskId: { in: taskIds } },
                _count: { _all: true },
            });

            for (const row of rows) {
                const count = counts.get(row.taskId);
                if (count) {
                    count[row.status] = row._count._all;
                }
            }

            return ok(counts);
        } catch (e) {
            return err(mapError(e));
        }
    }
}

export const taskTopicRepository = new TaskTopicRepository(prisma);
