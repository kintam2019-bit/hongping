import { NextRequest, NextResponse } from 'next/server';

const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY;

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const ref = searchParams.get('ref');
  const maxWidth = parseInt(searchParams.get('maxwidth') ?? '400', 10);

  if (!ref) {
    return NextResponse.json({ error: 'Missing photo_reference' }, { status: 400 });
  }
  if (!GOOGLE_API_KEY) {
    return NextResponse.json({ error: 'API key not configured' }, { status: 500 });
  }

  const photoUrl =
    `https://maps.googleapis.com/maps/api/place/photo` +
    `?maxwidth=${Math.min(maxWidth, 1600)}` +
    `&photo_reference=${ref}` +
    `&key=${GOOGLE_API_KEY}`;

  try {
    // Google returns a 302 redirect — follow it to get the image
    const res = await fetch(photoUrl, { redirect: 'follow' });

    if (!res.ok) {
      return NextResponse.json({ error: 'Failed to fetch photo' }, { status: 502 });
    }

    const imageBuffer = await res.arrayBuffer();
    const contentType = res.headers.get('content-type') || 'image/jpeg';

    return new NextResponse(imageBuffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=86400, s-maxage=86400',
      },
    });
  } catch (err) {
    console.error('Photo proxy failed:', err);
    return NextResponse.json({ error: 'Photo fetch failed' }, { status: 502 });
  }
}
