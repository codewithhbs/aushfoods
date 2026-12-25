export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  const wiki = src.match(/^(https:\/\/upload\.wikimedia\.org\/wikipedia\/commons)\/([0-9a-f]\/[0-9a-f]{2})\/([^/]+\.(?:jpe?g|png))$/i);
  if (wiki) {
    // Wikimedia refuses any other thumbnail width, so round up to one it serves.
    const size = [250, 330, 500, 960, 1280, 1920].find((w) => w >= width) || 1920;
    return `${wiki[1]}/thumb/${wiki[2]}/${wiki[3]}/${size}px-${wiki[3]}`;
  }
  return `${src}${src.includes('?') ? '&' : '?'}w=${width}`;
}
