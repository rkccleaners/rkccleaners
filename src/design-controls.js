export function initDesignControls() {
  if (!document.querySelector('.hero')) return;
  const root = document.documentElement;
  const panel = document.createElement('details');
  panel.className = 'design-controls';
  panel.innerHTML = `<summary>Adjust hero design</summary><p>Move each element independently. Copy settings to share them.</p><div></div><button type="button" data-reset>Reset</button> <button type="button" data-copy>Copy settings</button><output aria-live="polite"></output>`;
  const groups = [
    [
      'Title',
      [
        ['Horizontal', 'titleX', 0],
        ['Vertical', 'titleY', 0],
      ],
    ],
    [
      'Description',
      [
        ['Horizontal', 'descriptionX', 0],
        ['Vertical', 'descriptionY', 0],
      ],
    ],
    [
      'Business details',
      [
        ['Horizontal', 'detailsX', 0],
        ['Vertical', 'detailsY', 0],
      ],
    ],
  ];
  const values = Object.fromEntries(
    groups.flatMap(([, controls]) =>
      controls.map(([, key, initial]) => [key, initial]),
    ),
  );
  const resets = [];
  const properties = {
    titleX: '--hero-title-x',
    titleY: '--hero-title-y',
    descriptionX: '--hero-description-x',
    descriptionY: '--hero-description-y',
    detailsX: '--hero-details-x',
    detailsY: '--hero-details-y',
  };
  for (const [name, controls] of groups) {
    const fieldset = document.createElement('fieldset');
    const legend = document.createElement('legend');
    legend.textContent = name;
    fieldset.append(legend);
    for (const [text, key, initial] of controls) {
      const label = document.createElement('label');
      label.textContent = text;
      const input = document.createElement('input');
      input.type = 'range';
      Object.assign(input, { min: -300, max: 300, step: 2, value: initial });
      const reading = document.createElement('span');
      function refresh() {
        values[key] = Number(input.value);
        reading.textContent = `${input.value}px`;
        root.style.setProperty(properties[key], `${input.value}px`);
      }
      input.addEventListener('input', refresh);
      label.append(input, reading);
      fieldset.append(label);
      resets.push(() => {
        input.value = initial;
        refresh();
      });
      refresh();
    }
    panel.querySelector('div').append(fieldset);
  }
  const palette = [
    ['blue', '--color-accent'],
    ['yellow', '--color-highlight'],
    ['logo', '--color-logo'],
    ['page', '--color-page'],
    ['navy', '--color-navy'],
    ['ink', '--color-ink'],
    ['muted', '--color-muted'],
    ['surface', '--color-surface'],
    ['line', '--color-line'],
    ['focus', '--color-focus'],
    ['prismBlue', '--color-prism-blue'],
    ['prismYellow', '--color-prism-yellow'],
    ['servicePanel', '--color-service-panel'],
    ['quietWarm', '--color-quiet-warm'],
    ['linenBase', '--color-linen-base'],
    ['foldedLinen', '--color-folded-linen'],
  ];
  const colors = {};
  const probe = document.createElement('span');
  probe.hidden = true;
  document.body.append(probe);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  function readColor(property) {
    probe.style.color = `var(${property})`;
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = getComputedStyle(probe).color;
    context.fillRect(0, 0, 1, 1);
    return (
      '#' +
      [...context.getImageData(0, 0, 1, 1).data]
        .slice(0, 3)
        .map((value) => value.toString(16).padStart(2, '0'))
        .join('')
    );
  }
  const colorFields = document.createElement('fieldset');
  const legend = document.createElement('legend');
  legend.textContent = 'Brand colors';
  colorFields.append(legend);
  for (const [name, property] of palette) {
    const initial = readColor(property);
    colors[name] = initial;
    const label = document.createElement('label');
    label.textContent = name;
    const picker = document.createElement('input');
    picker.type = 'color';
    picker.value = initial;
    const hex = document.createElement('input');
    hex.type = 'text';
    hex.value = initial;
    hex.maxLength = 7;
    hex.setAttribute('aria-label', `${name} hex color`);
    function apply(value) {
      if (!/^#[0-9a-f]{6}$/i.test(value)) return;
      root.style.setProperty(property, value);
      colors[name] = value;
      picker.value = value;
      hex.value = value;
    }
    picker.addEventListener('input', () => apply(picker.value));
    hex.addEventListener('input', () => apply(hex.value));
    label.append(picker, hex);
    colorFields.append(label);
    resets.push(() => {
      root.style.removeProperty(property);
      colors[name] = initial;
      picker.value = initial;
      hex.value = initial;
    });
  }
  probe.remove();
  panel.querySelector('div').prepend(colorFields);
  panel
    .querySelector('[data-reset]')
    .addEventListener('click', () => resets.forEach((reset) => reset()));
  panel.querySelector('[data-copy]').addEventListener('click', async () => {
    const text = `Hero design settings: ${JSON.stringify({ ...values, ...colors })}`;
    panel.querySelector('output').textContent = text;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* Settings remain available for manual copying. */
    }
  });
  document.body.append(panel);
}
