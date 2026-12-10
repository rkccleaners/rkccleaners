import { gsap } from 'gsap';

const storageKey = 'rkc-page-transition';
const cooldown = 400;
const transitionSpeed = 1.15;

function imageBounds(image, width, height) {
  const scale = Math.max(
    width / image.naturalWidth,
    height / image.naturalHeight,
  );
  const imageWidth = image.naturalWidth * scale;
  const imageHeight = image.naturalHeight * scale;
  return {
    width: imageWidth,
    height: imageHeight,
    left: (width - imageWidth) / 2,
    top: (height - imageHeight) / 2,
  };
}

function createCover(frame) {
  const cover = document.createElement('div');
  cover.id = 'page-transition-cover';
  cover.setAttribute('aria-hidden', 'true');
  const image = new Image();
  image.src = frame;
  cover.append(image);
  document.documentElement.append(cover);
  return cover;
}

async function playCoverVideo(video, time, rate) {
  video.muted = true;
  video.playbackRate = rate;
  video.style.opacity = '0';
  try {
    if (video.readyState < 1) {
      await new Promise((resolve) =>
        video.addEventListener('loadedmetadata', resolve, { once: true }),
      );
    }
    const position = time % video.duration;
    if (
      Number.isFinite(position) &&
      Math.abs(video.currentTime - position) > 0.05
    ) {
      const seeked = new Promise((resolve) =>
        video.addEventListener('seeked', resolve, { once: true }),
      );
      video.currentTime = position;
      await seeked;
    }
    await video.play();
    if (video.requestVideoFrameCallback)
      await new Promise((resolve) => video.requestVideoFrameCallback(resolve));
    video.style.opacity = '1';
  } catch {
    // The poster remains visible if playback is unavailable.
  }
}

function restorePlayingVideo(video, parent) {
  // Preserve playback and decoder state when moving the live video back into the banner.
  if (parent.moveBefore) parent.moveBefore(video, null);
  else parent.append(video);
  video.removeAttribute('data-transition-video');
  video.removeAttribute('style');
  video.play().catch(() => {});
}

function saveFrame(video, fallback) {
  if (video.readyState < 2 || video.seeking) return fallback;
  const frame = document.createElement('canvas');
  frame.width = video.videoWidth;
  frame.height = video.videoHeight;
  frame.getContext('2d').drawImage(video, 0, 0);
  return frame.toDataURL('image/jpeg', 0.85);
}

export function initNavPageTransition({
  nav,
  preview,
  desktop,
  reducedMotion,
  prepareVideo,
  resetPreview,
}) {
  const root = document.documentElement;
  const header = nav.closest('.site-header');
  let busy = root.dataset.pageTransition === 'arriving';
  let availableAt = 0;
  let timeline;
  let restoreVideo;

  function finish() {
    restoreVideo?.();
    restoreVideo = undefined;
    document.getElementById('page-transition-cover')?.remove();
    root.removeAttribute('data-page-transition');
    gsap.set(
      [
        header,
        preview.querySelector('.nav-preview-media'),
        preview.querySelector('.nav-preview-title'),
        preview.querySelector('.nav-preview-logo'),
      ],
      { clearProps: 'opacity' },
    );
    busy = false;
    availableAt = Date.now() + cooldown;
    resetPreview();
    document.dispatchEvent(new Event('page-transition-finished'));
  }

  async function arrive() {
    let saved;
    try {
      saved = JSON.parse(sessionStorage.getItem(storageKey) || 'null');
      sessionStorage.removeItem(storageKey);
    } catch {
      finish();
      return;
    }
    const banner = document.querySelector('.page-band-media');
    if (
      !saved ||
      saved.path !== location.pathname ||
      !banner ||
      reducedMotion.matches
    ) {
      if (busy) finish();
      return;
    }
    busy = true;
    root.dataset.pageTransition = 'arriving';
    const cover =
      document.getElementById('page-transition-cover') ||
      createCover(saved.frame);
    const image = cover.querySelector('img');
    try {
      await image.decode();
      window.scrollTo({ top: 0, behavior: 'instant' });
      gsap.set(cover, {
        top: 0,
        left: 0,
        width: innerWidth,
        height: innerHeight,
      });
      gsap.set(image, imageBounds(image, innerWidth, innerHeight));
      const target = banner.getBoundingClientRect();
      const video = banner.querySelector('video');
      const videoParent = video.parentNode;
      video.setAttribute('data-transition-video', '');
      cover.append(video);
      restoreVideo = () => {
        restorePlayingVideo(video, videoParent);
      };
      const media = [image, video];
      gsap.set(video, imageBounds(image, innerWidth, innerHeight));
      const elapsed = saved.savedAt ? (Date.now() - saved.savedAt) / 1000 : 0;
      await Promise.race([
        playCoverVideo(
          video,
          saved.time + elapsed * (saved.rate ?? 0.9),
          saved.rate ?? 0.9,
        ),
        new Promise((resolve) => setTimeout(resolve, 1500)),
      ]);
      if (video.style.opacity === '1') image.style.visibility = 'hidden';
      timeline = gsap
        .timeline({
          defaults: { duration: 1, ease: 'power3.inOut' },
        })
        .timeScale(transitionSpeed);
      timeline.to(
        cover,
        {
          top: target.top,
          left: target.left,
          width: target.width,
          height: target.height,
        },
        0,
      );
      timeline.to(media, imageBounds(image, target.width, target.height), 0);
      await timeline;
      restoreVideo();
      restoreVideo = undefined;
      root.dataset.pageTransition = 'revealing';
      timeline = gsap.timeline().timeScale(transitionSpeed);
      timeline.to(cover, { opacity: 0, duration: 0.18 }, 0);
      timeline.fromTo(
        header,
        { opacity: 0 },
        { opacity: 1, duration: 0.35 },
        0.12,
      );
      await timeline;
    } catch {
      // Normal navigation remains usable when media cannot be decoded.
    } finally {
      finish();
    }
  }

  nav.addEventListener('click', async (event) => {
    const link = event.target.closest('a[data-preview]');
    if (
      !link ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      link.target ||
      link.hasAttribute('download')
    )
      return;
    const destination = new URL(link.href);
    if (destination.origin !== location.origin) return;
    if (busy) {
      event.preventDefault();
      return;
    }
    if (
      !desktop.matches ||
      reducedMotion.matches ||
      !preview.classList.contains('is-visible')
    )
      return;
    event.preventDefault();
    busy = true;
    root.dataset.pageTransition = 'leaving';
    const media = preview.querySelector('.nav-preview-media');
    const bounds = media.getBoundingClientRect();
    const snapshot = prepareVideo();
    const cover = createCover(snapshot.frame);
    const image = cover.querySelector('img');
    try {
      await image.decode();
      gsap.set(cover, {
        top: bounds.top,
        left: bounds.left,
        width: bounds.width,
        height: bounds.height,
        borderTopRightRadius: getComputedStyle(media).borderTopRightRadius,
      });
      gsap.set(image, imageBounds(image, bounds.width, bounds.height));
      const video = snapshot.video;
      const videoParent = video.parentNode;
      video.setAttribute('data-transition-video', '');
      cover.append(video);
      restoreVideo = () => {
        restorePlayingVideo(video, videoParent);
      };
      gsap.set(video, imageBounds(image, bounds.width, bounds.height));
      await Promise.race([
        playCoverVideo(video, snapshot.time, snapshot.rate),
        new Promise((resolve) => setTimeout(resolve, 1500)),
      ]);
      if (video.style.opacity === '1') image.style.visibility = 'hidden';
      timeline = gsap.timeline().timeScale(transitionSpeed);
      timeline.to(
        [
          header,
          media,
          preview.querySelector('.nav-preview-title'),
          preview.querySelector('.nav-preview-logo'),
        ],
        { opacity: 0, duration: 0.22 },
        0,
      );
      timeline.to(
        cover,
        {
          top: 0,
          left: 0,
          width: innerWidth,
          height: innerHeight,
          borderTopRightRadius: 0,
          duration: 0.8,
          ease: 'power3.inOut',
        },
        0.12,
      );
      timeline.to(
        [image, video],
        {
          ...imageBounds(image, innerWidth, innerHeight),
          duration: 0.8,
          ease: 'power3.inOut',
        },
        0.12,
      );
      await timeline;
      sessionStorage.setItem(
        storageKey,
        JSON.stringify({
          frame: saveFrame(video, snapshot.frame),
          time: video.currentTime,
          rate: video.playbackRate,
          savedAt: Date.now(),
          path: destination.pathname,
        }),
      );
    } catch {
      // Fall back to a regular page load if the transition cannot be prepared.
    }
    location.assign(destination.href);
  });

  window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
      timeline?.kill();
      finish();
      arrive();
    }
  });
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches && busy) {
      timeline?.progress(1);
    }
  });
  // The early head script covers the page before its first paint.
  queueMicrotask(arrive);
  return {
    isNavigating: () => busy,
    canPreview: () => !busy && Date.now() >= availableAt,
  };
}
