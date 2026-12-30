'use strict';

const $ = (id) => document.getElementById(id);
const numberFormat = new Intl.NumberFormat('en', { maximumFractionDigits: 2 });
const STRING_FIELDS = ['id', 'name', 'type', 'tagline', 'description', 'fact', 'accent'];
const NUMBER_FIELDS = ['order', 'diameterKm', 'distanceMillionKm', 'yearEarthDays', 'dayEarthHours', 'moons'];
const PAGE_ANCHORS = ['', 'main', 'overview', 'explore', 'about'];

let planets = [];
let currentId = null;

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function illustration(planet) {
  const node = element('span', 'planet');
  node.dataset.planet = planet.id;
  if (planet.id === 'saturn') node.append(element('span', 'ring-back'), element('span', 'globe'));
  return node;
}

function isDwarf(planet) {
  return planet.type === 'Dwarf planet';
}

function setAccent(node, accent) {
  if (CSS.supports('color', accent)) node.style.setProperty('--accent', accent);
  else node.style.removeProperty('--accent');
}

function isPlanet(value) {
  return Boolean(value)
    && STRING_FIELDS.every((key) => typeof value[key] === 'string')
    && NUMBER_FIELDS.every((key) => Number.isFinite(value[key]));
}

function showState(state) {
  $('loading').hidden = state !== 'loading';
  $('error').hidden = state !== 'error';
  $('explorer').hidden = state !== 'ready';
}

async function loadPlanets() {
  const retried = document.activeElement === $('retry');
  showState('loading');
  try {
    const response = await fetch('/api/planets', {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error(`The server responded with status ${response.status}.`);
    const data = await response.json();
    if (!Array.isArray(data?.planets) || !data.planets.length || !data.planets.every(isPlanet)) {
      throw new Error('The server sent planet data in an unexpected format.');
    }
    planets = [...data.planets].sort((a, b) => a.order - b.order);
  } catch (error) {
    let message = error.message;
    if (error.name === 'TimeoutError') message = 'The request took too long.';
    else if (error instanceof TypeError) message = 'Check your connection and that the server is running.';
    else if (error instanceof SyntaxError) message = 'The server response was not valid JSON.';
    $('error-detail').textContent = message;
    showState('error');
    if (retried) $('retry').focus();
    return;
  }
  buildSelector();
  showState('ready');
  const requested = location.hash.slice(1);
  route();
  if (retried) $('planet-name').focus();
  // The explorer was hidden while loading, so the browser could not scroll to it.
  else if (!PAGE_ANCHORS.includes(requested)) $('explore').scrollIntoView();
  else if (requested === 'explore' || requested === 'about') $(requested).scrollIntoView();
}

function buildSelector() {
  $('selector').replaceChildren(...planets.map((planet) => {
    const link = element('a');
    link.href = `#${planet.id}`;
    link.dataset.id = planet.id;
    setAccent(link, planet.accent);
    const thumb = element('span', 'thumb');
    thumb.setAttribute('aria-hidden', 'true');
    thumb.append(illustration(planet));
    link.append(thumb, element('span', '', planet.name));
    if (isDwarf(planet)) {
      link.classList.add('dwarf');
      link.append(element('small', '', planet.type));
    }
    const item = element('li');
    item.append(link);
    return item;
  }));
}

function statistic(label, value, unit, note) {
  const group = element('div');
  const detail = element('dd');
  detail.append(element('span', 'value', numberFormat.format(value)), ' ', element('span', 'unit', unit));
  if (note) detail.append(element('span', 'note', note));
  group.append(element('dt', '', label), detail);
  return group;
}

function meter(planet, key, label) {
  const largest = planets.reduce((a, b) => (b[key] > a[key] ? b : a));
  const share = planet[key] / largest[key];
  const percent = share < 0.01 ? 'under 1' : `about ${Math.round(share * 100)}`;
  const text = planet === largest
    ? `${label}: the greatest of the worlds shown.`
    : `${label}: ${percent}% of ${largest.name}’s.`;
  const group = element('div');
  const track = element('div', 'track');
  track.setAttribute('aria-hidden', 'true');
  const fill = element('div', 'fill');
  fill.style.width = `${share * 100}%`;
  track.append(fill);
  group.append(element('p', '', text), track);
  return group;
}

function setPagerLink(link, planet, label) {
  link.href = `#${planet.id}`;
  link.textContent = label.replace('%s', planet.name);
}

function renderPlanet(planet) {
  currentId = planet.id;
  const index = planets.indexOf(planet);
  setAccent($('detail'), planet.accent);

  const art = illustration(planet);
  art.setAttribute('role', 'img');
  art.setAttribute('aria-label', `Stylised illustration of ${planet.name}, not to scale`);
  $('portrait-stage').replaceChildren(art);

  $('planet-order').textContent = isDwarf(planet) ? 'Beyond Neptune' : `Planet ${planet.order} from the Sun`;
  $('history').hidden = planet.id !== 'pluto';
  for (const key of ['name', 'type', 'tagline', 'description', 'fact']) {
    $(`planet-${key}`).textContent = planet[key];
  }

  const spin = Math.abs(planet.dayEarthHours);
  $('stats').replaceChildren(
    statistic('Diameter', planet.diameterKm, 'km'),
    statistic('Average distance from the Sun', planet.distanceMillionKm, 'million km'),
    statistic('Year (one orbit)', planet.yearEarthDays, 'Earth days'),
    statistic('Rotation period (sidereal)', spin, 'Earth hours', 'One spin against the stars, not noon to noon'),
    statistic('Known moons', planet.moons, planet.moons === 1 ? 'moon' : 'moons', 'Counts change with discoveries'),
  );
  $('meters').replaceChildren(
    meter(planet, 'diameterKm', 'Diameter'),
    meter(planet, 'distanceMillionKm', 'Distance from the Sun'),
  );

  setPagerLink($('previous'), planets.at(index - 1), '← Previous: %s');
  setPagerLink($('next'), planets[(index + 1) % planets.length], 'Next: %s →');

  for (const link of $('selector').querySelectorAll('a')) {
    if (link.dataset.id === planet.id) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
}

function route() {
  if (!planets.length) return;
  const hash = location.hash.slice(1);
  if (PAGE_ANCHORS.includes(hash)) {
    $('not-found').hidden = true;
    if (!currentId) renderPlanet(planets[0]);
    return;
  }
  const match = planets.find((planet) => planet.id === hash);
  $('not-found').hidden = Boolean(match);
  if (!match) {
    $('not-found').textContent = 'World not found. Choose one of the worlds below.';
    renderPlanet(planets.find((planet) => planet.id === currentId) ?? planets[0]);
    return;
  }
  const changed = currentId !== null && currentId !== match.id;
  renderPlanet(match);
  if (changed) {
    const position = isDwarf(match)
      ? 'a dwarf planet'
      : `planet ${match.order} of ${planets.filter((planet) => !isDwarf(planet)).length}`;
    $('announcer').textContent = `Showing ${match.name}, ${position}.`;
  }
}

window.addEventListener('hashchange', () => {
  route();
  const hash = location.hash.slice(1);
  // Bring the guide into view when a planet is chosen from well above or below it.
  if (planets.some((planet) => planet.id === hash)) {
    const box = $('explorer').getBoundingClientRect();
    if (box.top > window.innerHeight * 0.6 || box.bottom < 0) $('explore').scrollIntoView();
  }
});

$('selector').addEventListener('keydown', (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const links = [...$('selector').querySelectorAll('a')];
  const index = links.indexOf(event.target);
  const target = {
    ArrowLeft: index - 1,
    ArrowRight: index + 1,
    Home: 0,
    End: links.length - 1,
  }[event.key];
  if (index < 0 || target === undefined) return;
  event.preventDefault();
  links[(target + links.length) % links.length].focus();
});

$('motion-toggle').addEventListener('click', (event) => {
  const paused = document.body.classList.toggle('motion-paused');
  event.currentTarget.textContent = paused ? 'Resume motion' : 'Pause motion';
});

$('retry').addEventListener('click', loadPlanets);

loadPlanets();