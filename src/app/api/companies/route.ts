import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { slugify, uniqueSlug } from '@/lib/slugify';
import { uploadLogoToBlob } from '@/lib/blob';

/** Generate a guaranteed unique slug */
async function generateUniqueSlug(name: string): Promise<string> {
  const base = slugify(name);
  let slug = base;
  let suffix = 0;

  while (true) {
    const existing = await prisma.company.findUnique({ where: { id: slug } });
    if (!existing) return slug;
    suffix++;
    slug = uniqueSlug(base, suffix);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      name,
      category,
      description,
      address,
      phone,
      website,
      about,
      logoBase64,   // client-side File → base64 data URL
      logoUrl,      // Google photo URL to download & re-upload
    } = body;

    // ── Validation ──
    if (!name || typeof name !== 'string' || !name.trim()) {
      return NextResponse.json({ error: '請輸入商戶名稱' }, { status: 400 });
    }
    if (!category || typeof category !== 'string') {
      return NextResponse.json({ error: '請選擇產業分類' }, { status: 400 });
    }

    // ── Generate unique slug ──
    const slug = await generateUniqueSlug(name.trim());

    // ── Upload logo to Vercel Blob ──
    let finalLogoUrl: string | null = null;

    if (logoBase64 && typeof logoBase64 === 'string') {
      finalLogoUrl = await uploadLogoToBlob(
        { base64: logoBase64 },
        slug,
      );
    } else if (logoUrl && typeof logoUrl === 'string') {
      // Download from Google photo URL, then re-upload to Vercel Blob
      try {
        const res = await fetch(logoUrl, { signal: AbortSignal.timeout(10000) });
        if (res.ok) {
          const buffer = Buffer.from(await res.arrayBuffer());
          const contentType = res.headers.get('content-type') || 'image/jpeg';

          finalLogoUrl = await uploadLogoToBlob(
            { buffer, contentType },
            slug,
          );
        }
      } catch (err) {
        console.error('Failed to download Google photo:', err);
        // Non-fatal: continue without logo
      }
    }

    // ── Create company in database ──
    const company = await prisma.company.create({
      data: {
        id: slug,
        name: name.trim(),
        category,
        description: description?.trim() || null,
        address: address?.trim() || null,
        phone: phone?.trim() || null,
        website: website?.trim() || null,
        about: about?.trim() || null,
        logoUrl: finalLogoUrl,
      },
    });

    // ── Revalidate homepage/search cache ──
    revalidatePath('/');

    return NextResponse.json({ slug: company.id, name: company.name }, { status: 201 });
  } catch (err) {
    console.error('POST /api/companies error:', err);
    return NextResponse.json(
      { error: '伺服器錯誤，請稍後再試' },
      { status: 500 },
    );
  }
}
