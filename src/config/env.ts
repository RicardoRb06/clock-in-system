import { boolean, z } from "zod";

const envSchema = z.object({
    PORT: z.string().min(1, "PORT_MISSING: A porta não foi carregada do arquivo .env."),
    JWT_SECRET: z.string().min(1, "JWT_SECRET_MISSING: A chave secreta do JWT não foi carregada do arquivo .env."),
    DATABASE_URL: z.string().min(1, "DATABASE_URL_MISSING: A URL do banco de dados não foi carregada do arquivo .env."),
    CORS_ALLOWED_ORIGINS: z.string().min(1, "CORS_ALLOWED_ORIGINS_MISSING: As origns do CORS não foram carregadas do arquivo .env")
    .transform((val) => val.split(",")
        .map((origin) => origin.trim())
        .filter(boolean)
    ),
    COORDINATOR_NAME: z.string().min(1, "COORDINATOR_NAME_MISSING: O nome do coordenador inicial não foi carregado do arquivo .env."),
    COORDINATOR_EMAIL: z.string().email("COORDINATOR_EMAIL_INVALID: O e-mail do coordenador inicial não foi carregado do arquivo .env ou é inválido."),
    COORDINATOR_REGISTRATION: z.string().min(1, "COORDINATOR_REGISTRATION_MISSING: A matrícula do coordenador inicial não foi carregada do arquivo .env."),
    COORDINATOR_PASSWORD: z.string().min(1, "COORDINATOR_PASSWORD_MISSING: A senha do coordenador inicial não foi carregada do arquivo .env."),
});

export const env = envSchema.parse(process.env);