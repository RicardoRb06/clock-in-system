import type { Result } from '../utils/result.js';

export abstract class BaseUseCase<Input = void, Output = void, E = Error> {

    abstract execute(input: Input): Promise<Result<Output, E>>;

}

export type UseCaseInput<T> = T extends BaseUseCase<infer Input, any, any> ? Input : never;

export type UseCaseOutput<T> = T extends BaseUseCase<any, infer Output, any> ? Output : never;
