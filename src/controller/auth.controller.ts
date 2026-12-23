import type { Request, Response } from 'express';
import { complete, fail } from '../utils/result.js';
import { AUTH_COOKIE_NAME, AUTH_COOKIE_OPTIONS } from '../config/cookies.js';
import type { LoginUseCase } from '../use-case/auth/login.use-case.js';
import { RegisterUseCase } from '../use-case/auth/register.use-case.js';
import type { MeUseCase } from '../use-case/auth/me.use-case.js';

export class AuthController {

    private loginUseCase: LoginUseCase;
    private registerUseCase: RegisterUseCase;
    private meUseCase: MeUseCase;

    constructor(loginUseCase: LoginUseCase, registerUseCase: RegisterUseCase, meUseCase: MeUseCase) {
        this.loginUseCase = loginUseCase;
        this.registerUseCase = registerUseCase;
        this.meUseCase = meUseCase;
    }

    public async register(req: Request, res: Response) {
        const data = req.body;
        const result = await this.registerUseCase.execute({ name: data.name, email: data.email, registration: data.registration, role: data.role, teamId: data.teamId });

        if(!result.success) {
            return fail(res, 400, result.error);
        }

        const token = result.data;
        res.cookie(AUTH_COOKIE_NAME, token, AUTH_COOKIE_OPTIONS);

        return complete(res, 201);
    }

    public async login(req: Request, res: Response) {
        const data = req.body;
        const result = await this.loginUseCase.execute({ email: data.name, password: data.password });

        if(!result.success) {
            return fail(res, 400, result.error);
        }

        const token = result.data;
        res.cookie(AUTH_COOKIE_NAME, token, AUTH_COOKIE_OPTIONS);

        return complete(res, 201);
    }

    public async logout(req: Request, res: Response) {
        const { maxAge, ...clearOptions } = AUTH_COOKIE_OPTIONS;

        res.clearCookie(AUTH_COOKIE_NAME, clearOptions);
        
        return complete(res, 200, { message: "Logout realizado com sucesso" });
    }


    public async me(req: Request, res: Response) {
        const result = await this.meUseCase.execute(req.user.id);

        if(!result.success) {
            return fail(res, 400, result.error);
        }

        return complete(res, 201, { name: result.data.name, role: result.data.role, teamId: result.data.teamId, mustChangePassword: result.data.mustChangePassword  });
    }
}