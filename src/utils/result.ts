import type { Request, Response } from 'express';


export type Result<T, E = Error> =
    | {success: true; data: T}
    | {success: false; error: E};


export function ok(): Result<void>;
export function ok<T>(data: T): Result<T>;
export function ok(data?: unknown): Result<unknown> {
    return { success: true, data: data };
}

export function err(error: Error): Result<never> {
    return { success: false, error: error};
}

export function complete<T = null>(res: Response, status: number, data?: T) {
    return res.status(status).json({
        success: true,
        data: data,
    });
}

export function fail(res: Response, status: number, error: Error) {
    return res.status(status).json({
        success: false,
        message: error.message
    });
}