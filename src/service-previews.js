import { startServiceVideoLoop } from './service-video-loop.js';

export function initServicePreviews(section) {
  if (!section) return;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let active;
  const previews = [];

  for (const article of section.querySelectorAll('.service')) {
    const media = article.querySelector('.service-media');
    const video = media.querySelector('video');
    video.loop = true;
    video.playbackRate = 0.95;
    const poster = new Image();
    poster.className = 'service-preview-still';
    poster.src = video.dataset.firstFrame;
    poster.loading = 'lazy';
    poster.alt = '';
    poster.setAttribute('aria-hidden', 'true');
    media.append(poster);
    const control = document.createElement('button');
    control.type = 'button';
    control.className = 'service-preview-control';
    control.setAttribute('aria-describedby', `${article.id}-description`);
    article.querySelector('.service-copy').id = `${article.id}-description`;
    media.append(control);
    const startTime = Number(video.dataset.previewStart || 0);
    if (video.readyState >= 1) video.currentTime = startTime;
    else
      video.addEventListener(
        'loadedmetadata',
        () => {
          video.currentTime = startTime;
        },
        { once: true },
      );
    let stopLoop;
    const preview = { stop };
    previews.push(preview);

    function setState(playing) {
      article.classList.toggle('is-active', playing);
      media.classList.toggle('is-playing', playing && video.readyState >= 2);
      control.setAttribute('aria-pressed', String(playing));
      control.setAttribute(
        'aria-label',
        `${playing ? 'Pause' : 'Play'} preview: ${article.querySelector('h3').textContent.trim()}`,
      );
    }
    function stop() {
      if (active === preview) active = undefined;
      stopLoop?.();
      stopLoop = undefined;
      video.pause();
      setState(false);
      if (video.readyState >= 1) video.currentTime = startTime;
    }
    function play(explicit = false) {
      if (reducedMotion.matches && !explicit) return;
      if (active === preview) return;
      active?.stop();
      active = preview;
      setState(true);
      video
        .play()
        .then(() => {
          if (active !== preview) return;
          media.classList.add('is-playing');
          stopLoop = startServiceVideoLoop(video);
        })
        .catch(stop);
    }
    setState(false);
    article.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse') play();
    });
    article.addEventListener('pointerleave', () => {
      if (!control.matches(':focus-visible')) stop();
    });
    control.addEventListener('focus', () => {
      if (control.matches(':focus-visible')) play();
    });
    control.addEventListener('blur', stop);
    control.addEventListener('click', () =>
      active === preview ? stop() : play(true),
    );
    article.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') stop();
    });
  }
  reducedMotion.addEventListener('change', () => active?.stop());
  window.addEventListener('pagehide', () =>
    previews.forEach((preview) => preview.stop()),
  );
}
