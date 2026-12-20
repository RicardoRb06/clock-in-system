import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        environment: "node",
        testTimeout: 30_000,
        hookTimeout: 60_000,
        include: ["tests/**/*.test.ts"],
        env: {
            PORT: "8080",
            JWT_SECRET: "test-secret",
            DATABASE_URL: "postgresql://postgres:postgres@localhost:5432/test?schema=public",
            CORS_ALLOWED_ORIGINS: "http://localhost:5173",
            COORDINATOR_NAME: "coordinator",
            COORDINATOR_EMAIL: "coordinator@test.com",
            COORDINATOR_REGISTRATION: "0000",
            COORDINATOR_PASSWORD: "test-password",
        },
    },
});