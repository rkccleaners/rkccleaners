import { gsap } from 'gsap';

export function initOpeningScreen(headline) {
  const root = document.documentElement;
  const screen = document.querySelector('.opening-screen');
  if (!screen) return;
  if (!root.classList.contains('has-opening-screen') || scrollY > 0) {
    screen.remove();
    root.classList.remove('has-opening-screen');
    return;
  }
  const line = headline.cloneNode(true);
  line.removeAttribute('id');
  line.className = 'opening-line';
  const style = getComputedStyle(headline);
  for (const property of [
    'font-family',
    'font-size',
    'font-weight',
    'font-style',
    'line-height',
    'letter-spacing',
    'color',
  ]) {
    line.style.setProperty(property, style.getPropertyValue(property));
  }
  const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    const fragment = document.createDocumentFragment();
    for (const character of node.textContent) {
      if (/\s/.test(character)) fragment.append(character);
      else {
        const letter = document.createElement('span');
        letter.className = 'opening-letter';
        letter.textContent = character;
        fragment.append(letter);
      }
    }
    node.replaceWith(fragment);
  }
  screen.replaceChildren(line);
  const events = new AbortController();
  const position = () => {
    const bounds = headline.getBoundingClientRect();
    Object.assign(line.style, {
      left: `${bounds.left}px`,
      top: `${bounds.top}px`,
      width: `${bounds.width}px`,
    });
  };
  position();
  document.fonts.ready.then(() => {
    if (screen.isConnected) position();
  });
  window.addEventListener('resize', position, { signal: events.signal });
  const dismiss = () => {
    animation.kill();
    events.abort();
    screen.remove();
    root.classList.remove('has-opening-screen');
  };
  const animation = gsap.timeline({ onComplete: dismiss });
  animation.fromTo(
    line.querySelectorAll('.opening-letter'),
    { opacity: 0 },
    {
      opacity: 1,
      duration: 0.06,
      stagger: { amount: 0.08 },
      ease: 'power1.out',
    },
  );
  animation.to(screen, { opacity: 0, duration: 0.1, ease: 'power1.out' }, 0.1);
  for (const event of ['keydown', 'wheel', 'pointerdown']) {
    window.addEventListener(event, dismiss, {
      once: true,
      passive: true,
      signal: events.signal,
    });
  }
  window.addEventListener('pagehide', dismiss, {
    once: true,
    signal: events.signal,
  });
}
