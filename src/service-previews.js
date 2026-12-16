import { startServiceVideoLoop } from './service-video-loop.js';

export function initServicePreviews(section) {
  if (!section) return;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let active;

  for (const article of section.querySelectorAll('.service')) {
    const media = article.querySelector('.service-media');
    const video = media.querySelector('video');
    video.loop = true;
    video.defaultPlaybackRate = 0.95 * 0.85;
    video.playbackRate = video.defaultPlaybackRate;
    const poster = new Image();
    poster.className = 'service-preview-still';
    poster.src = video.dataset.firstFrame;
    poster.loading = 'lazy';
    poster.alt = '';
    poster.setAttribute('aria-hidden', 'true');
    media.append(poster);
    const heading = article.querySelector('h3');
    const copy = article.querySelector('.service-copy');
    copy.id = `${article.id}-description`;
    const control = document.createElement('button');
    control.type = 'button';
    control.className = 'service-preview-control';
    control.textContent = heading.textContent;
    control.setAttribute('aria-controls', copy.id);
    heading.replaceChildren(control);

    const link = document.createElement('a');
    link.className = 'button chrome-contact';
    link.href = `${import.meta.env.BASE_URL}services/#${article.id}`;
    link.setAttribute('aria-label', `Learn more about ${control.textContent}`);
    link.innerHTML = `
      <span class="contact-label">Learn more</span>
      <span aria-hidden="true">↗</span>
    `;
    copy.append(link);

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

    let pinned = false;
    let stopLoop;
    const preview = { close };

    function setExpanded(expanded) {
      article.classList.toggle('is-active', expanded);
      control.setAttribute('aria-expanded', String(expanded));
      copy.inert = !expanded;
    }

    function close() {
      if (active !== preview) return;
      active = undefined;
      pinned = false;
      setExpanded(false);
      stopLoop?.();
      stopLoop = undefined;
      video.pause();
      media.classList.remove('is-playing');
      if (video.readyState >= 1) video.currentTime = startTime;
    }

    async function open() {
      if (active === preview) return;
      active?.close();
      active = preview;
      setExpanded(true);
      if (reducedMotion.matches) return;
      try {
        await video.play();
      } catch {
        // Keep the details and full-color still visible if playback is blocked.
        return;
      }
      if (active !== preview || stopLoop) return;
      media.classList.add('is-playing');
      stopLoop = startServiceVideoLoop(video);
    }

    setExpanded(false);
    article.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse') open();
    });
    article.addEventListener('pointerleave', () => {
      if (!pinned && !article.matches(':has(:focus-visible)')) close();
    });
    control.addEventListener('focus', () => {
      if (control.matches(':focus-visible')) open();
    });
    control.addEventListener('click', (event) => {
      // The first pointer click keeps a hover preview open. Keyboard activation toggles it.
      if (active === preview && (pinned || event.detail === 0)) {
        close();
      } else {
        pinned = true;
        open();
      }
    });
    article.addEventListener('focusout', (event) => {
      if (!article.contains(event.relatedTarget)) close();
    });
    article.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      if (event.target === link) control.focus({ preventScroll: true });
      close();
    });
  }
  reducedMotion.addEventListener('change', () => active?.close());
  window.addEventListener('pagehide', () => active?.close());
}
