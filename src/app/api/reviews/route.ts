import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q');
  const companyId = searchParams.get('companyId');

  const where: any = {};

  if (companyId) {
    where.companyId = companyId;
  }

  if (q) {
    where.OR = [
      { company: { name: { contains: q, mode: 'insensitive' } } },
      { company: { category: { contains: q, mode: 'insensitive' } } },
      { title: { contains: q, mode: 'insensitive' } },
      { content: { contains: q, mode: 'insensitive' } },
    ];
  }

  const reviews = await prisma.review.findMany({
    where,
    include: {
      company: { select: { name: true, category: true, logoUrl: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });

  const result = reviews.map((r) => ({
    id: r.id,
    companyId: r.companyId,
    company: r.company,
    author: r.author,
    rating: r.rating,
    title: r.title,
    content: r.content,
    createdAt: r.createdAt.toISOString(),
  }));

  return NextResponse.json(result);
}
