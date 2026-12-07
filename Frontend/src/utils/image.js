export function normalizeImageUrl(raw) {
  const value = String(raw || '').trim();
  if (!value) return '';

  // Keep base64 data URLs as-is
  if (value.startsWith('data:image/')) return value;

  try {
    const url = new URL(value);
    const isGoogleHost = /(^|\.)google\./i.test(url.hostname);
    if (isGoogleHost) {
      const extracted = url.searchParams.get('imgurl') || url.searchParams.get('mediaurl');
      if (extracted) return extracted.trim();
    }
  } catch {
    // Keep non-URL strings (e.g. relative paths) untouched
  }

  return value;
}

export function productImage(p) {
  return normalizeImageUrl(p?.imageUrl ?? p?.imageURL ?? p?.image);
}
