import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

interface UserPayload {
    id: string;
    name: string;
    role: string;
}

export class TokenService {

    signUser(id: string, name: string, role: string): string {
        const payload: UserPayload = { id, name, role };
        return jwt.sign(payload, env.JWT_SECRET, { expiresIn: '1h' });
    }

    verifyToken(token: string): UserPayload | null {
        try {
            const decoded = jwt.verify(token, env.JWT_SECRET) as UserPayload;
            return decoded;
        } catch (error) {
            return null;
        }
    }
}