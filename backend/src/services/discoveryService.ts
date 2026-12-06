import { prisma } from '../db/client.js';
import { HttpError } from '../errors.js';
import type { ListQuery } from '../contracts.js';

export async function listStartups(query: ListQuery) {
  const where = query.search
    ? {
        OR: [
          { name: { contains: query.search, mode: 'insensitive' as const } },
          { sector: { contains: query.search, mode: 'insensitive' as const } },
        ],
      }
    : {};
  const [items, total] = await Promise.all([
    prisma.startup.findMany({
      where,
      orderBy: { name: 'asc' },
      skip: (query.page - 1) * query.limit,
      take: query.limit,
      include: { founders: { select: { id: true, name: true, role: true } }, source: true },
    }),
    prisma.startup.count({ where }),
  ]);
  return { items, page: query.page, limit: query.limit, total };
}

export async function getStartup(id: string) {
  const startup = await prisma.startup.findUnique({
    where: { id },
    include: { founders: true, source: true },
  });
  if (!startup) throw new HttpError(404, 'NOT_FOUND', 'Startup not found');
  return startup;
}

export async function getFounder(id: string) {
  const founder = await prisma.founder.findUnique({
    where: { id },
    include: { startup: { include: { source: true } }, source: true, emails: { include: { source: true } } },
  });
  if (!founder) throw new HttpError(404, 'NOT_FOUND', 'Founder not found');
  return { ...founder, emailNote: 'Source-backed only. Not mailbox-verified.' };
}
