/**
 * Lightweight image URL optimizer to speed up loading on mobile connections.
 * Rewrites Unsplash URLs to right-sized compressed WebP/AVIF via auto=format.
 * Leaves local uploads, data URLs, and other hosts untouched.
 */
export function optimizeImageUrl(url: string | undefined | null, width = 480, quality = 72): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (!trimmed || trimmed.startsWith('data:') || trimmed.startsWith('blob:') || trimmed.startsWith('/')) {
    return trimmed;
  }

  try {
    if (trimmed.includes('images.unsplash.com')) {
      const parsed = new URL(trimmed);
      parsed.searchParams.set('w', String(width));
      parsed.searchParams.set('q', String(quality));
      parsed.searchParams.set('auto', 'format');
      parsed.searchParams.set('fit', 'crop');
      return parsed.toString();
    }
  } catch {
    // ignore invalid URLs
  }

  return trimmed;
}
