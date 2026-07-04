import { NextRequest, NextResponse } from 'next/server';

const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY;
const PLACES_BASE = 'https://maps.googleapis.com/maps/api/place';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q');
  const placeId = searchParams.get('place_id');

  if (!GOOGLE_API_KEY) {
    return NextResponse.json({ error: 'Google API key not configured on server' }, { status: 500 });
  }

  /* ── Autocomplete search ── */
  if (query) {
    if (query.trim().length < 2) {
      return NextResponse.json({ predictions: [] });
    }

    const url =
      `${PLACES_BASE}/autocomplete/json` +
      `?input=${encodeURIComponent(query.trim())}` +
      `&types=establishment` +
      `&components=country:hk` +
      `&language=zh-TW` +
      `&key=${GOOGLE_API_KEY}`;

    try {
      const res = await fetch(url);
      const data = await res.json();

      if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
        console.error('Google Places Autocomplete error:', data.status, data.error_message);
      }

      return NextResponse.json({
        predictions: data.predictions?.map((p: any) => ({
          placeId: p.place_id,
          description: p.description,
          mainText: p.structured_formatting?.main_text ?? '',
          secondaryText: p.structured_formatting?.secondary_text ?? '',
        })) ?? [],
      });
    } catch (err) {
      console.error('Places autocomplete fetch failed:', err);
      return NextResponse.json({ error: 'Failed to fetch predictions' }, { status: 502 });
    }
  }

  /* ── Place Details ── */
  if (placeId) {
    const fields = [
      'name',
      'formatted_address',
      'website',
      'formatted_phone_number',
      'photos',
      'types',
      'address_components',
      'geometry',
    ].join(',');

    const url =
      `${PLACES_BASE}/details/json` +
      `?place_id=${placeId}` +
      `&fields=${fields}` +
      `&language=zh-TW` +
      `&key=${GOOGLE_API_KEY}`;

    try {
      const res = await fetch(url);
      const data = await res.json();

      if (data.status !== 'OK' || !data.result) {
        return NextResponse.json({
          error: true,
          message: data.error_message ?? '找不到該商戶嘅詳細資料',
        });
      }

      const result = data.result;

      // Determine region from address_components
      let region = '';
      if (result.address_components) {
        const allComps = result.address_components.map((c: any) => c.long_name);

        // Hong Kong Island districts (English + Chinese)
        const hkIsland = [/central.*western/i, /wan chai/i, /eastern/i, /southern/i, /中西區/, /灣仔/, /東區/, /南區/, /中環/, /金鐘/, /銅鑼灣/, /灣仔/, /上環/, /西環/];
        // Kowloon
        const kowloon = [/kowloon city/i, /kwun tong/i, /sham shui po/i, /wong tai sin/i, /yau tsim mong/i, /九龍城/, /觀塘/, /深水埗/, /黃大仙/, /油尖旺/, /尖沙咀/, /旺角/, /油麻地/, /九龍/];
        // New Territories
        const nt = [/islands/i, /kwai tsing/i, /north/i, /sai kung/i, /sha tin/i, /tai po/i, /tsuen wan/i, /tuen mun/i, /yuen long/i, /離島/, /葵青/, /北區/, /西貢/, /沙田/, /大埔/, /荃灣/, /屯門/, /元朗/];

        const check = (patterns: RegExp[]) => patterns.some((p) => allComps.some((c: string) => p.test(c)));

        if (check(hkIsland)) region = 'hki';
        else if (check(kowloon)) region = 'kowloon';
        else if (check(nt)) region = 'nt';
      }

      return NextResponse.json({
        name: result.name ?? '',
        address: result.formatted_address ?? '',
        website: result.website ?? '',
        phone: result.formatted_phone_number ?? '',
        region,
        photoRefs: result.photos?.slice(0, 1).map((p: any) => p.photo_reference) ?? [],
      });
    } catch (err) {
      console.error('Place details fetch failed:', err);
      return NextResponse.json({ error: 'Failed to fetch place details' }, { status: 502 });
    }
  }

  return NextResponse.json({ error: 'Missing q or place_id parameter' }, { status: 400 });
}
