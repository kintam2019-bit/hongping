import { put, del } from '@vercel/blob';

/**
 * Upload an image to Vercel Blob and return the public URL.
 *
 * @param source - Either a Buffer (from File or Google download) or a base64 data URL
 * @param slug - Used as the filename prefix
 * @param contentType - e.g. "image/png", "image/jpeg"
 * @returns public blob URL or null on failure
 */
export async function uploadLogoToBlob(
  source: { buffer: Buffer; contentType: string } | { base64: string },
  slug: string,
): Promise<string | null> {
  try {
    let buffer: Buffer;
    let ext: string;

    if ('buffer' in source) {
      buffer = source.buffer;
      ext = source.contentType.split('/')[1] === 'jpeg' ? 'jpg' : source.contentType.split('/')[1] || 'png';
    } else {
      // Parse data URL: "data:image/png;base64,iVBORw0KGgo..."
      const matches = source.base64.match(/^data:(image\/\w+);base64,(.+)$/);
      if (!matches) return null;
      const mime = matches[1];
      buffer = Buffer.from(matches[2], 'base64');
      ext = mime.split('/')[1] === 'jpeg' ? 'jpg' : mime.split('/')[1] || 'png';
    }

    // Limit to ~5MB
    if (buffer.length > 5 * 1024 * 1024) return null;

    const filename = `${slug}.${ext}`;
    const contentType = `image/${ext === 'jpg' ? 'jpeg' : ext}`;

    const blob = await put(filename, buffer, {
      access: 'public',
      contentType,
      addRandomSuffix: false, // we want predictable filenames so re-upload overwrites
    });

    return blob.url;
  } catch (err) {
    console.error('Vercel Blob upload failed:', err);
    return null;
  }
}

/**
 * Delete a previously uploaded logo from Vercel Blob.
 */
export async function deleteLogoFromBlob(url: string): Promise<void> {
  try {
    await del(url);
  } catch (err) {
    console.error('Vercel Blob delete failed:', err);
  }
}
