import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q');

  if (!query || query.trim().length < 1) {
    return NextResponse.json([]);
  }

  const q = query.trim();

  const companies = await prisma.company.findMany({
    where: {
      OR: [
        { name: { contains: q, mode: 'insensitive' } },
        { category: { contains: q, mode: 'insensitive' } },
      ],
    },
    include: {
      _count: { select: { reviews: true } },
      reviews: { select: { rating: true } },
    },
    take: 10,
  });

  const results = companies.map((c) => {
    const ratings = c.reviews.map((r) => r.rating);
    const avg = ratings.length > 0 ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;
    return {
      id: c.id,
      name: c.name,
      category: c.category,
      rating: Math.round(avg * 10) / 10,
      reviewCount: c._count.reviews,
    };
  });

  return NextResponse.json(results);
}
