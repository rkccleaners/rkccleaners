import { initServicePreviews } from './service-previews.js';
import { initOpeningScreen } from './opening-screen.js';
import { navVideoSpeed } from './video-speed.js';
import { initNavPageTransition } from './nav-page-transition.js';
import { initBentoLights } from '../exploration/v2/src/bento-lights.js';
import { initHeaderMenu } from '../exploration/v2/src/header-menu.js';
import { initLinenScene } from '../exploration/v2/src/linen-scene.js';
import { initScrollReveals } from './scroll-reveals.js';

if (import.meta.env.DEV) {
  Promise.all([
    import('./design-controls.js'),
    import('./design-controls.css'),
  ]).then(([{ initDesignControls }]) => initDesignControls());
}

const header = document.querySelector('.site-header');
const hero = document.querySelector('.hero');

initHeaderMenu(header, '(width <= 56rem), (hover: none)');

const desktopServices = matchMedia('(width > 56rem) and (hover: hover)');

const nav = header.querySelector('.site-nav');
const navPreview = document.querySelector('.nav-preview');
const previewTitle = navPreview.querySelector('.nav-preview-title');
const previewVideo = navPreview.querySelector('video');
const previewMotion = matchMedia('(prefers-reduced-motion: reduce)');
const previewDirectory = `${import.meta.env.BASE_URL}media/site-videos/`;
const previewMedia = {
  linens: [
    'services-preview.mp4?v=20261210-1256',
    'services-preview.jpg?v=20261210-1256',
  ],
  'dry-clean': ['dry-clean.mp4', 'dry-clean.jpg'],
  team: ['contact-background.mp4', 'contact-background.jpg'],
  wash: ['main-loop.mp4', 'main-loop.jpg'],
  'main-loop': ['linens.mp4', 'linens.jpg'],
};
const setPreviewLinenActive = initLinenScene({
  canvas: navPreview.querySelector('canvas'),
  region: navPreview,
  columns: 32,
  rows: 40,
  pixelRatioLimit: 1.5,
  active: false,
});

let stopPreviewLoop;

const isPreviewNavigation = initNavPageTransition({
  nav,
  preview: navPreview,
  desktop: desktopServices,
  reducedMotion: previewMotion,
  resetPreview: hideNavPreview,
  prepareVideo: () => {
    const active =
      [...navPreview.querySelectorAll('video')].findLast(
        (item) => !item.classList.contains('is-loop-standby'),
      ) || previewVideo;
    let snapshot = { frame: active.poster, time: 0 };
    if (active.readyState >= 2 && !active.seeking) {
      const frame = document.createElement('canvas');
      frame.width = active.videoWidth;
      frame.height = active.videoHeight;
      frame.getContext('2d').drawImage(active, 0, 0);
      snapshot = {
        frame: frame.toDataURL('image/jpeg', 0.85),
        time: active.currentTime,
      };
    }
    stopPreviewLoop?.();
    stopPreviewLoop = undefined;
    return { ...snapshot, rate: active.playbackRate, video: previewVideo };
  },
});

function hideNavPreview() {
  if (isPreviewNavigation.isNavigating()) return;
  navPreview.classList.remove('is-visible');
  navPreview.setAttribute('aria-hidden', 'true');
  nav.querySelector('.is-hovered')?.classList.remove('is-hovered');
  setPreviewLinenActive?.(false);
  stopPreviewLoop?.();
  stopPreviewLoop = undefined;
  previewVideo.pause();
}

function showNavPreview(event) {
  if (!isPreviewNavigation.canPreview()) return;
  if (!desktopServices.matches) return;
  if (event.type === 'pointerover' && event.pointerType !== 'mouse') return;
  const option = event.target.closest('a, summary');
  if (!option) return;

  if (
    option.classList.contains('is-hovered') &&
    navPreview.classList.contains('is-visible')
  )
    return;
  const activeItem = option;
  navPreview.setAttribute('aria-hidden', 'false');
  const media = previewMedia[option.dataset.preview ?? 'linens'];
  const previewSource = `${previewDirectory}${media[0]}`;
  const previewPoster = media[1] ? `${previewDirectory}${media[1]}` : '';
  nav.querySelector('.is-hovered')?.classList.remove('is-hovered');
  activeItem.classList.add('is-hovered');
  if (previewVideo.getAttribute('src') !== previewSource) {
    stopPreviewLoop?.();
    stopPreviewLoop = undefined;
    previewVideo.pause();
    previewVideo.src = previewSource;
    previewVideo.poster = previewPoster;
    previewVideo.load();
  }
  previewTitle.textContent = (
    option.querySelector('.contact-label') ?? option
  ).textContent.trim();
  navPreview.classList.add('is-visible');
  setPreviewLinenActive?.(true);
  if (!previewMotion.matches && !stopPreviewLoop) {
    stopPreviewLoop = playBufferedLoop(
      previewVideo,
      navVideoSpeed(previewVideo),
    );
  }
}
nav.addEventListener('click', showNavPreview, { capture: true });
nav.addEventListener('pointerover', showNavPreview);
nav.addEventListener('pointermove', showNavPreview);
nav.addEventListener('focusin', showNavPreview);
nav.addEventListener('pointerleave', hideNavPreview);
nav.addEventListener('focusout', (event) => {
  if (!nav.contains(event.relatedTarget)) hideNavPreview();
});
nav.addEventListener(
  'keydown',
  (event) => {
    if (event.key === 'Escape') hideNavPreview();
  },
  { capture: true },
);
desktopServices.addEventListener('change', hideNavPreview);
previewMotion.addEventListener('change', () => {
  if (previewMotion.matches) hideNavPreview();
});

new IntersectionObserver(
  ([entry]) => {
    header.classList.toggle('is-at-footer', entry.intersectionRatio >= 0.12);
  },
  { threshold: 0.12 },
).observe(document.querySelector('.site-footer'));

function playBufferedLoop(video, rate, fadeDuration = 450) {
  video.playbackRate = rate;
  video.play().catch(() => {});
  if (!video.requestVideoFrameCallback) return () => video.pause();

  const buffer = video.cloneNode(true);
  buffer.classList.add('loop-buffer', 'is-loop-standby');
  buffer.removeAttribute('aria-label');
  buffer.setAttribute('aria-hidden', 'true');
  buffer.muted = true;
  buffer.preload = 'auto';
  buffer.playbackRate = rate;
  video.after(buffer);

  let playing = video;
  let standby = buffer;
  let frame;
  let stopped = false;
  let switching = false;
  let fade;

  async function crossfade() {
    switching = true;
    try {
      await standby.play();
      if (stopped) return;
      // Fade the incoming video over a fully opaque outgoing frame.
      playing.after(standby);
      standby.classList.remove('is-loop-standby');
      fade = standby.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: fadeDuration,
        easing: 'ease-in-out',
      });
      await fade.finished;
      if (stopped) return;
      playing.cancelVideoFrameCallback(frame);
      playing.pause();
      playing.currentTime = 0;
      playing.classList.add('is-loop-standby');
      [playing, standby] = [standby, playing];
      frame = playing.requestVideoFrameCallback(checkFrame);
    } catch {
      if (!stopped) standby.pause();
    } finally {
      switching = false;
    }
  }

  function checkFrame(_, { mediaTime }) {
    if (stopped) return;
    const remaining = (playing.duration - mediaTime) / rate;
    if (
      !switching &&
      remaining <= fadeDuration / 1000 + 0.1 &&
      standby.readyState >= 3 &&
      !standby.seeking
    ) {
      crossfade();
    }
    frame = playing.requestVideoFrameCallback(checkFrame);
  }
  frame = playing.requestVideoFrameCallback(checkFrame);
  return () => {
    stopped = true;
    playing.cancelVideoFrameCallback(frame);
    fade?.cancel();
    if (playing !== video && video.readyState >= 1)
      video.currentTime = playing.currentTime;
    video.pause();
    buffer.pause();
    buffer.remove();
    video.classList.remove('is-loop-standby');
  };
}

const desktopHeader = matchMedia('(width > 760px)');
initServicePreviews(document.querySelector('.hover-service-previews'));
const loopVideos = [...document.querySelectorAll('main video[loop]')].filter(
  (video) => !video.closest('.hover-service-previews'),
);
if (loopVideos.length) {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const stopLoops = new Map();
  const observer = new IntersectionObserver((entries) => {
    if (reducedMotion.matches) return;
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      if (
        (target.closest('.page-band-media') ||
          target.hasAttribute('data-transition-video')) &&
        ['arriving', 'revealing'].includes(
          document.documentElement.dataset.pageTransition,
        )
      )
        continue;
      observer.unobserve(target);
      if (stopLoops.has(target)) continue;
      const rate = target.closest('.page-band-media')
        ? navVideoSpeed(target)
        : target.classList.contains('contact-background')
          ? 0.75
          : target.closest('.service-media')
            ? 0.95
            : 1;
      stopLoops.set(
        target,
        playBufferedLoop(
          target,
          rate,
          target.closest('.service-media') ? 1000 : 450,
        ),
      );
    }
  });

  function updateVideoPlayback() {
    for (const video of loopVideos) {
      const hiddenContactVideo =
        video.classList.contains('contact-background') &&
        !desktopHeader.matches;
      if (reducedMotion.matches || hiddenContactVideo) {
        observer.unobserve(video);
        stopLoops.get(video)?.();
        stopLoops.delete(video);
        if (video.currentSrc) video.load();
      } else if (!stopLoops.has(video)) {
        observer.observe(video);
      }
    }
  }

  document.addEventListener('page-transition-finished', () => {
    for (const video of loopVideos) {
      if (video.closest('.page-band-media') && !stopLoops.has(video)) {
        observer.unobserve(video);
        observer.observe(video);
      }
    }
  });
  updateVideoPlayback();
  reducedMotion.addEventListener('change', updateVideoPlayback);
  desktopHeader.addEventListener('change', updateVideoPlayback);
}

function updateHeaderAppearance() {
  const overHero = desktopHeader.matches
    ? window.scrollY <= 0
    : Boolean(hero) && window.scrollY < header.offsetHeight;
  header.classList.toggle('is-over-hero', overHero);
  header.classList.toggle(
    'is-past-hero-nav',
    !overHero && (desktopHeader.matches || Boolean(hero)),
  );
}

updateHeaderAppearance();
window.addEventListener('scroll', updateHeaderAppearance, { passive: true });
window.addEventListener('pageshow', updateHeaderAppearance);
desktopHeader.addEventListener('change', updateHeaderAppearance);

if (hero) {
  initLinenScene({
    canvas: hero.querySelector('.hero-linen canvas'),
    region: hero,
    columns: 32,
    rows: 40,
    pixelRatioLimit: 1.5,
    stationary: true,
    canPush({ clientX }) {
      const { left, width } = hero.getBoundingClientRect();
      return desktopHeader.matches && clientX < left + width * 0.38;
    },
  });
}

const footerPanel = document.querySelector('.footer-panel');
const contactSection = document.querySelector(
  '#contact:has(.contact-video-layer)',
);

if (contactSection) {
  new ResizeObserver(([entry]) => {
    contactSection.style.setProperty(
      '--contact-footer-height',
      `${entry.target.offsetHeight}px`,
    );
  }).observe(footerPanel);
} else {
  initLinenScene({
    canvas: footerPanel.querySelector('canvas'),
    region: footerPanel,
  });
}

if (contactSection) {
  initLinenScene({
    canvas: contactSection.querySelector('.contact-linen canvas'),
    region: document.body,
    columns: 32,
    rows: 40,
    pixelRatioLimit: 1.5,
    stationary: true,
    canPush() {
      return desktopHeader.matches;
    },
  });
}

initBentoLights('.image-placeholder');

initScrollReveals();
if (hero) initOpeningScreen(hero.querySelector('#hero-title'));
