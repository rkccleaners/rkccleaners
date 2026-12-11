function createRevealLetters(heading) {
  const letters = document.createElement('span');
  letters.setAttribute('aria-hidden', 'true');
  let index = 0;

  for (const node of heading.childNodes) {
    if (node.nodeType !== Node.TEXT_NODE) {
      letters.append(node.cloneNode(true));
      continue;
    }

    for (const character of node.textContent) {
      if (/\s/.test(character)) {
        letters.append(character);
        continue;
      }
      const letter = document.createElement('span');
      letter.className = 'reveal-letter';
      letter.style.setProperty('--letter-index', index);
      letter.textContent = character;
      letters.append(letter);
      index += 1;
    }
  }

  return letters;
}

export function initScrollReveals() {
  if (
    !('IntersectionObserver' in window) ||
    matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return;
  }

  const facts = document.querySelector('#quality .company-story-facts');
  if (facts) {
    const counterObserver = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        counterObserver.disconnect();
        for (const number of facts.querySelectorAll('strong')) {
          const text = number.textContent.trim();
          const animated = document.createElement('span');
          animated.setAttribute('aria-hidden', 'true');
          const readable = document.createElement('span');
          readable.className = 'sr-only';
          readable.textContent = text;
          number.replaceChildren(readable, animated);
          const started = performance.now();
          function update(now) {
            const progress = Math.min((now - started) / 1200, 1);
            const eased = 1 - (1 - progress) ** 3;
            animated.textContent = text.replace(/\d+/g, (value) =>
              String(Math.round(Number(value) * eased)),
            );
            if (progress < 1) requestAnimationFrame(update);
          }
          requestAnimationFrame(update);
        }
      },
      { threshold: 0.35 },
    );
    counterObserver.observe(facts);
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.15 },
  );

  for (const heading of document.querySelectorAll('.page-band h1, main h2')) {
    const readableText = document.createElement('span');
    readableText.className = 'sr-only';
    readableText.textContent = heading.innerText.replace(/\s+/g, ' ').trim();
    heading.replaceChildren(readableText, createRevealLetters(heading));
    heading.classList.add('reveal-title');
    observer.observe(heading);
  }

  const fadeTargets = [
    'main :is(.hero-copy h1, .hero-description, .hero-ribbon li)',
    'main :is(.service h3, .service p, .service-media, .interior-copy p, .interior-copy .button, img:not(.service-preview-still), .image-placeholder)',
    'main :is(.testimonial-grid figure, .contact-grid > div p, .contact-details, .contact-grid form)',
    '.site-footer :is(.footer-columns > *, .footer-bottom)',
  ];

  for (const element of document.querySelectorAll(fadeTargets.join(', '))) {
    if (element.closest('.hover-service-previews')) continue;
    element.classList.add('reveal-fade');
    observer.observe(element);
  }
}
