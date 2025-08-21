export function detectEmbedCode(text: string): string | null {
  // Detectează YouTube embeds
  const youtubeRegex = /<iframe[^>]*src="[^"]*youtube\.com\/embed\/[^"]*"[^>]*><\/iframe>/gi;
  const youtubeMatch = text.match(youtubeRegex);
  if (youtubeMatch) return youtubeMatch[0];

  // Detectează iframe embeds generice
  const iframeRegex = /<iframe[^>]*src="[^"]*"[^>]*><\/iframe>/gi;
  const iframeMatch = text.match(iframeRegex);
  if (iframeMatch) return iframeMatch[0];

  // Detectează video embeds
  const videoRegex = /<video[^>]*>[^<]*<\/video>/gi;
  const videoMatch = text.match(videoRegex);
  if (videoMatch) return videoMatch[0];

  return null;
}

export function removeEmbedFromText(text: string, embedCode: string): string {
  return text.replace(embedCode, '').trim();
}