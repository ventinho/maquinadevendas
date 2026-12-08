import { PrismaClient } from "@prisma/client";

// Singleton em globalThis também em produção: o Next carrega este módulo em
// vários grafos (instrumentation, páginas, rotas) e cada PrismaClient abre o
// seu próprio pool, esgotando o pooler do Supabase (pool_size 15).
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = (globalForPrisma.prisma ??= new PrismaClient());
