import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;

  const company = await prisma.company.findUnique({
    where: { id: slug },
    include: {
      reviews: {
        orderBy: { createdAt: 'desc' },
      },
      _count: { select: { reviews: true } },
    },
  });

  if (!company) {
    return NextResponse.json({ error: 'Company not found' }, { status: 404 });
  }

  const ratings = company.reviews.map((r) => r.rating);
  const averageRating =
    ratings.length > 0
      ? Math.round((ratings.reduce((a, b) => a + b, 0) / ratings.length) * 10) / 10
      : 0;

  return NextResponse.json({
    id: company.id,
    name: company.name,
    category: company.category,
    description: company.description,
    address: company.address,
    phone: company.phone,
    website: company.website,
    about: company.about,
    logoUrl: company.logoUrl,
    createdAt: company.createdAt.toISOString(),
    averageRating,
    totalReviews: company._count.reviews,
    reviews: company.reviews.map((r) => ({
      id: r.id,
      author: r.author,
      rating: r.rating,
      title: r.title,
      content: r.content,
      createdAt: r.createdAt.toISOString(),
    })),
  });
}
