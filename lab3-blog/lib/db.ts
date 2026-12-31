import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as typeof globalThis & { __lab3Prisma?: PrismaClient };

// 在同一 Node.js 进程内复用 PrismaClient，包括开发热更新和服务端模块。
export const prisma = globalForPrisma.__lab3Prisma ?? (globalForPrisma.__lab3Prisma = new PrismaClient());
