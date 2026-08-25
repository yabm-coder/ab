import { prisma } from "@/lib/prisma";

const LIMIT_PER_HOUR = Number(process.env.AI_RATE_LIMIT_PER_HOUR ?? 10);
const WINDOW_MS = 60 * 60 * 1000;

export type RateLimitResult = { allowed: true } | { allowed: false; retryAfterMinutes: number };

/**
 * DB-backed (not in-memory) so the limit holds across server restarts and
 * multiple instances. One count query on the happy path, one extra lookup
 * only when the limit is actually hit.
 */
export async function checkAiRateLimit(userId: string): Promise<RateLimitResult> {
  const since = new Date(Date.now() - WINDOW_MS);
  const count = await prisma.aiGenerationLog.count({ where: { userId, createdAt: { gte: since } } });

  if (count < LIMIT_PER_HOUR) {
    return { allowed: true };
  }

  const oldest = await prisma.aiGenerationLog.findFirst({
    where: { userId, createdAt: { gte: since } },
    orderBy: { createdAt: "asc" },
  });
  const retryAt = (oldest?.createdAt.getTime() ?? Date.now()) + WINDOW_MS;
  const retryAfterMinutes = Math.max(1, Math.ceil((retryAt - Date.now()) / 60000));
  return { allowed: false, retryAfterMinutes };
}

export async function recordAiGeneration(userId: string) {
  await prisma.aiGenerationLog.create({ data: { userId } });
}
