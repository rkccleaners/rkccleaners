export function navVideoSpeed(video) {
  const source =
    video.getAttribute('src') ||
    video.currentSrc ||
    video.querySelector('source')?.getAttribute('src') ||
    '';
  return source.includes('services-preview.mp4') ? 0.75 : 0.9;
}
