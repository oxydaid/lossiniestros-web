// Vercel Image Optimization makes the thumbnail; the allowed host and width are set in vercel.json.
export function thumbUrl(url: string): string {
  return url.includes('.public.blob.vercel-storage.com/')
    ? `/_vercel/image?url=${encodeURIComponent(url)}&w=640&q=75`
    : url;
}

// Docker, local dev and an exhausted quota have no optimizer: show the original instead.
export function useOriginal(event: Event, url: string): void {
  const img = event.target as HTMLImageElement;
  if (img.getAttribute('src') !== url) img.src = url;
}
