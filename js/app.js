/* ==========================================================================
   李渝林 · 十二星座星图（纯原生 JS 引擎，无依赖）
   One page, twelve monthly constellations. A flat star chart fills the
   desktop/tablet viewport and turns freely as a whole, with full 3D rotation
   in every direction. No rings, no readout HUD, no autorotation.
   Data: js/constellations.js · Copy: js/content.js · Logic: this file.
   ========================================================================== */

(() => {
  'use strict';

  // Absolute URL of this project's root, derived from where js/app.js itself
  // was loaded. This keeps QR image paths working when the folder is served
  // from a sub-path or opened directly from disk, not just from the domain root.
  const APP_ROOT_URL = (() => {
    const current = document.currentScript;
    const script = current && current.src ? current : [...document.scripts].find((el) => /\/js\/app\.js(?:$|[?#])/.test(el.src));
    try {
      return new URL('../', script ? script.src : document.baseURI).href;
    } catch {
      return new URL('./', window.location.href).href;
    }
  })();

  /* ------------------------------------------------------------------------
     DOM handles
     ------------------------------------------------------------------------ */
  const root = document.documentElement;
  const page = document.getElementById('page');
  const canvas = document.getElementById('sky');
  const ctx = canvas.getContext('2d');
  const viewport = document.getElementById('viewport');
  const profile = document.getElementById('profile');
  const intro = document.getElementById('intro');
  const typedEl = document.getElementById('typed');
  const typedNameEl = document.getElementById('typed-name');
  const brandNameEl = document.getElementById('brand-name');
  const resetLink = document.getElementById('reset-view');
  const zodiacSelect = document.getElementById('zodiac-select');
  const zodiacSwitcher = document.querySelector('.zodiac-switcher');
  const portalEls = {
    works: document.querySelector('.portal--work'),
    notes: document.querySelector('.portal--notes'),
    signal: document.querySelector('.portal--signal'),
  };
  const panel = document.getElementById('panel');
  const panelKicker = document.getElementById('panel-kicker');
  const panelTitle = document.getElementById('panel-title');
  const panelDeck = document.getElementById('panel-deck');
  const panelBody = document.getElementById('panel-body');
  const panelClose = panel.querySelector('[data-close]');

  const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  // ≥ 768px: full-viewport star chart with floating content (desktop + tablet).
  // ≤ 767px: normal, scrollable phone layout.
  const wideQuery = window.matchMedia('(min-width: 768px)');
  const debugMode = new URLSearchParams(window.location.search).has('debug');

  const TAU = Math.PI * 2;
  const D2R = Math.PI / 180;
  const R2D = 180 / Math.PI;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (min, max, value) => {
    const t = clamp((value - min) / (max - min), 0, 1);
    return t * t * (3 - 2 * t);
  };

  /* ------------------------------------------------------------------------
     Small math helpers: quaternions and colour
     ------------------------------------------------------------------------ */
  function qnormalize(q) {
    const length = Math.hypot(q[0], q[1], q[2], q[3]) || 1;
    return [q[0] / length, q[1] / length, q[2] / length, q[3] / length];
  }

  function qMultiply(a, b) {
    const ax = a[0], ay = a[1], az = a[2], aw = a[3];
    const bx = b[0], by = b[1], bz = b[2], bw = b[3];
    return [
      aw * bx + ax * bw + ay * bz - az * by,
      aw * by - ax * bz + ay * bw + az * bx,
      aw * bz + ax * by - ay * bx + az * bw,
      aw * bw - ax * bx - ay * by - az * bz,
    ];
  }

  function qAxisAngle(axis, angle) {
    const s = Math.sin(angle / 2);
    return [axis[0] * s, axis[1] * s, axis[2] * s, Math.cos(angle / 2)];
  }

  function qRotate(q, v) {
    const x = q[0], y = q[1], z = q[2], w = q[3];
    const vx = v[0], vy = v[1], vz = v[2];
    const tx = 2 * (y * vz - z * vy);
    const ty = 2 * (z * vx - x * vz);
    const tz = 2 * (x * vy - y * vx);
    return [
      vx + w * tx + (y * tz - z * ty),
      vy + w * ty + (z * tx - x * tz),
      vz + w * tz + (x * ty - y * tx),
    ];
  }

  function qFromRotationVector(vector, dt) {
    const wx = vector.x, wy = vector.y, wz = vector.z;
    const speed = Math.hypot(wx, wy, wz);
    const angle = speed * dt;
    if (angle < 1e-9) return [0, 0, 0, 1];
    const s = Math.sin(angle / 2) / speed;
    return [wx * s, wy * s, wz * s, Math.cos(angle / 2)];
  }

  function qSlerpToIdentity(q, t) {
    let x = q[0], y = q[1], z = q[2], w = q[3];
    if (w < 0) {
      x = -x; y = -y; z = -z; w = -w;
    }
    const half = Math.acos(clamp(w, -1, 1));
    if (half < 1e-5) return [0, 0, 0, 1];
    const sinHalf = Math.sin(half);
    const k = Math.sin((1 - t) * half) / sinHalf;
    const end = Math.sin(t * half) / sinHalf;
    return qnormalize([x * k, y * k, z * k, w * k + end]);
  }

  function eulerDegrees(q) {
    const x = q[0], y = q[1], z = q[2], w = q[3];
    const rx = Math.atan2(2 * (w * x + y * z), 1 - 2 * (x * x + y * y));
    const ry = Math.asin(clamp(2 * (w * y - z * x), -1, 1));
    const rz = Math.atan2(2 * (w * z + x * y), 1 - 2 * (y * y + z * z));
    const wrap = (a) => ((a * R2D + 180) % 360 + 360) % 360 - 180;
    return [wrap(rx), wrap(ry), wrap(rz)];
  }

  function hexToRgb(hex) {
    const value = hex.replace('#', '');
    return [
      parseInt(value.slice(0, 2), 16),
      parseInt(value.slice(2, 4), 16),
      parseInt(value.slice(4, 6), 16),
    ];
  }

  function rgba(hex, alpha) {
    const [r, g, b] = hexToRgb(hex);
    return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha.toFixed(3) + ')';
  }

  function mixHex(a, b, t) {
    const ca = hexToRgb(a);
    const cb = hexToRgb(b);
    const channel = (i) => Math.round(lerp(ca[i], cb[i], t)).toString(16).padStart(2, '0');
    return '#' + channel(0) + channel(1) + channel(2);
  }

  function mulberry32(seed) {
    let a = seed | 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ------------------------------------------------------------------------
     Data, month routing and copy
     - js/constellations.js  → window.ZODIAC (12 months of real star data)
     - js/content.js         → window.SITE_CONTENT (all editable copy)
     URL: /2, /index.html?month=2 or /?m=2 selects February (Aquarius).
     Without a valid month the current calendar month is used.
     ------------------------------------------------------------------------ */
  const DATA = window.ZODIAC;
  const CONTENT = window.SITE_CONTENT;
  if (!DATA || !CONTENT || !Array.isArray(DATA.months) || DATA.months.length !== 12) {
    throw new Error('缺少 js/constellations.js 或 js/content.js。');
  }
  const DATA_MONTHS = DATA.months.slice().sort((x, y) => x.month - y.month);

  function resolveMonth() {
    const params = new URLSearchParams(window.location.search);
    let raw = params.get('month') ?? params.get('m');
    if (raw === null) {
      // The bundled server rewrites /2 … /12 (and /02) to this page.
      const inPath = window.location.pathname.match(/\/(\d{1,2})(?:\/|\.html)?$/i);
      if (inPath) raw = inPath[1];
    }
    if (raw !== null) {
      const trimmed = String(raw).trim();
      if (/^\d{1,2}$/.test(trimmed)) {
        const n = Number(trimmed);
        if (n >= 1 && n <= 12) return n;
      }
    }
    return new Date().getMonth() + 1;
  }

  // Jump to another month while keeping the URL style the visitor arrived with:
  //   /2        → /7          (the bundled server rewrites the path)
  //   /?month=2 → /?month=7   (works on any static host)
  function navigateToMonth(nextMonth) {
    if (!Number.isInteger(nextMonth) || nextMonth < 1 || nextMonth > 12 || nextMonth === MONTH) return;
    const url = new URL(window.location.href);
    const queryMonth = url.searchParams.get('month') ?? url.searchParams.get('m');
    const pathMatch = url.pathname.match(/^(.*\/)(\d{1,2})(?:\/|\.html)?$/);
    if (queryMonth === null && pathMatch) {
      url.pathname = pathMatch[1] + String(nextMonth);
    } else {
      const params = new URLSearchParams(url.search);
      params.delete('m');
      params.set('month', String(nextMonth));
      // Keep valueless flags (e.g. ?debug) as "debug", not "debug=".
      url.search = [...params]
        .map(([key, value]) => (value === '' ? encodeURIComponent(key) : encodeURIComponent(key) + '=' + encodeURIComponent(value)))
        .join('&');
    }
    url.hash = '';
    window.location.assign(url.href);
  }

  const currentMonth = resolveMonth();
  const constellation = DATA_MONTHS.find((entry) => entry.month === currentMonth) || DATA_MONTHS.find((entry) => entry.month === 2);
  const MONTH = constellation.month;
  const palette = DATA.elements[constellation.element] || DATA.elements.air;

  // Constants shared with the handoff design (see README for their meaning).
  const CHART_SCALE = 1.0;
  const CAM_DISTANCE = 5.5;
  const INERTIA_TAU = 0.56;
  const INERTIA_STOP = 0.022;
  const MAX_INERTIA = 2.8;
  const ROT_PER_PIXEL = 0.0042;
  const FLOW_SCREEN_SPEED = 180;
  const FLOW_TRAIL_PX = 155;
  const FLOW_TRAIL_MIN = 0.08;
  const FLOW_TRAIL_MAX = 0.22;
  const FLOW_REST = 1.9;

  const fillCopy = (template, values) => String(template).replace(/\{(\w+)\}/g, (_, key) => (key in values ? values[key] : '{' + key + '}'));
  const COPY_VALUES = {
    name: CONTENT.brand.name,
    latin: CONTENT.brand.latin,
    zh: constellation.zh,
    en: constellation.en,
    abbr: constellation.abbr,
    mm: String(MONTH).padStart(2, '0'),
    month: MONTH,
    element: palette.zh,
    elementEn: palette.en,
    intro: CONTENT.profile.intro,
  };
  const filledCopy = (template) => fillCopy(template, COPY_VALUES);

  // The whole footer (copyright / ICP / city …) comes from CONTENT.filing.
  // Items may be plain strings or { text, href?, ariaLabel? }. An href turns
  // that item into a real link (external links open in a new tab); plain
  // items stay spans, and the "/" separators are generated here as well.
  // Nothing about the filing line is hardcoded in index.html.
  function renderFiling() {
    const host = document.getElementById('filing');
    if (!host) return;
    host.replaceChildren();
    for (const entry of CONTENT.filing || []) {
      const data = typeof entry === 'string' ? { text: entry } : (entry || {});
      if (data.text === undefined || data.text === null || String(data.text).trim() === '') continue;
      const text = filledCopy(String(data.text));
      if (host.childNodes.length) {
        const sep = makeEl('span', 'filing__sep', '/');
        sep.setAttribute('aria-hidden', 'true');
        host.append(sep);
      }
      const href = normalizeHref(data.href);
      if (href) {
        const a = makeEl('a', 'filing__link', text);
        a.href = href;
        if (/^https?:\/\//i.test(href)) {
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
        }
        if (data.ariaLabel) a.setAttribute('aria-label', filledCopy(String(data.ariaLabel)));
        host.append(a);
      } else {
        host.append(makeEl('span', '', text));
      }
    }
  }

  function applyCopy() {
    const c = CONTENT;
    const map = {
      skipBrand: filledCopy(c.ui.skipBrand),
      mobileMeta: filledCopy(c.ui.mobileMeta),
      constellationName: constellation.en.toUpperCase(),
      constellationAbbr: constellation.abbr,
      archive: filledCopy(c.profile.archive),
      archiveSep: c.profile.archiveSeparator,
      elementZh: filledCopy(c.profile.elementLabel),
      roleA: filledCopy(c.profile.role[0]),
      roleB: filledCopy(c.profile.role[1]),
      intro: filledCopy(c.profile.intro),
      status: filledCopy(c.profile.status),
      folio: filledCopy(c.profile.folio),
      constellationTitle: filledCopy(c.profile.constellationTitle),
      zodiacSwitchLabel: filledCopy(c.ui.zodiacSwitchLabel),
      exploreZh: filledCopy(c.ui.exploreZh),
      exploreEn: filledCopy(c.ui.exploreEn),
      resetLabel: filledCopy(c.ui.reset),
    };
    for (const [name, portal] of Object.entries(c.portals)) {
      for (const key of ['index', 'title', 'en', 'desc']) map['portals.' + name + '.' + key] = filledCopy(portal[key]);
    }
    document.querySelectorAll('[data-copy]').forEach((el) => {
      const value = map[el.getAttribute('data-copy')];
      if (typeof value === 'string') el.textContent = value;
    });
    document.querySelectorAll('.portal').forEach((el) => {
      const data = c.portals[el.dataset.panel];
      if (data && data.href) el.setAttribute('href', data.href);
    });
    const latin = document.getElementById('profile-latin');
    if (latin) {
      latin.replaceChildren(...c.brand.latinLines.map((text) => {
        const span = document.createElement('span');
        span.textContent = text;
        return span;
      }));
      latin.setAttribute('aria-label', filledCopy(c.brand.latinAria));
    }
    intro.setAttribute('aria-label', map.intro);
    const ghost = intro.querySelector('.intro__ghost');
    if (ghost) ghost.textContent = map.intro;
    typedEl.textContent = map.intro;
    // The name itself is a typewriter too: CSS ::before uses data-name as the
    // invisible width ghost; typed-name is the live streamed copy.
    brandNameEl.dataset.name = c.brand.name;
    brandNameEl.setAttribute('aria-label', c.brand.name);
    typedNameEl.textContent = c.brand.name;

    const paintHint = (el, items) => {
      if (!el) return;
      el.replaceChildren();
      items.forEach((item, i) => {
        if (i) {
          el.append(' ');
          const sep = document.createElement('span');
          sep.textContent = '·';
          el.append(sep, ' ');
        }
        const span = document.createElement('span');
        span.textContent = filledCopy(item);
        el.append(span);
      });
    };
    paintHint(document.getElementById('hint-desktop'), c.ui.hintDesktop);
    paintHint(document.getElementById('hint-touch'), c.ui.hintTouch);
    renderFiling();

    if (zodiacSelect) {
      zodiacSelect.replaceChildren(...DATA_MONTHS.map((entry) => {
        const option = document.createElement('option');
        option.value = String(entry.month);
        option.textContent = fillCopy(c.ui.zodiacOption, {
          ...COPY_VALUES,
          month: entry.month,
          mm: String(entry.month).padStart(2, '0'),
          zh: entry.zh,
          en: entry.en,
          abbr: entry.abbr,
        });
        return option;
      }));
      zodiacSelect.value = String(MONTH);
      zodiacSelect.setAttribute('aria-label', filledCopy(c.ui.zodiacSwitcherAria));
      zodiacSelect.addEventListener('change', () => navigateToMonth(Number(zodiacSelect.value)));
      // Any tap on the pill outside the native select itself (the old "切换"
      // label / chevron area) should still open the native month picker.
      if (zodiacSwitcher) {
        zodiacSwitcher.addEventListener('click', (event) => {
          if (event.target === zodiacSelect) return;
          event.preventDefault();
          try {
            if (typeof zodiacSelect.showPicker === 'function') zodiacSelect.showPicker();
            else zodiacSelect.focus();
          } catch {
            zodiacSelect.focus();
          }
        });
      }
    }

    viewport.setAttribute('aria-label', filledCopy(c.ui.viewportAria));
    resetLink.setAttribute('aria-label', filledCopy(c.ui.resetAria));
    panelClose.setAttribute('aria-label', filledCopy(c.ui.closePanel));
    document.title = filledCopy(c.meta.title);
    const description = document.querySelector('meta[name="description"]');
    if (description) description.setAttribute('content', filledCopy(c.meta.description));

    page.dataset.element = constellation.element;
    root.dataset.element = constellation.element;
    root.dataset.month = String(MONTH);
  }
  applyCopy();

  /* ------------------------------------------------------------------------
     Star catalogue for the active month
     Positions (J2000, RA in degrees), visual magnitude, and either spectral
     type (Aquarius design subset) or measured B−V colour index (all other
     signs from d3-celestial stars.8) drive star size and warmth. Lines and
     proper names follow the Stellarium modern sky culture; Aquarius keeps the
     handoff's extra conventional water-jar link ζ–π.
     ------------------------------------------------------------------------ */
  const SPECTRAL_TINT = { O: '#9dbdff', B: '#a9ceff', A: '#d8e6ff', F: '#fff1d8', G: '#ffdf9f', K: '#ffbd86', M: '#ff9872' };
  function spectralTint(spect) {
    return SPECTRAL_TINT[String(spect || '').trim().charAt(0).toUpperCase()] || '#dfeaf7';
  }
  const BV_STOPS = [
    [-0.40, [154, 183, 255]], [-0.15, [174, 201, 255]], [0.10, [213, 224, 255]],
    [0.40, [255, 240, 220]], [0.70, [255, 228, 181]], [1.00, [255, 208, 154]],
    [1.35, [255, 181, 129]], [1.80, [255, 155, 120]], [2.60, [255, 143, 114]],
  ];
  function bvTint(bv) {
    const value = Number.isFinite(Number(bv)) ? Number(bv) : 0.65;
    let lo = BV_STOPS[0], hi = BV_STOPS[BV_STOPS.length - 1];
    for (let i = 0; i < BV_STOPS.length - 1; i++) {
      if (value >= BV_STOPS[i][0] && value <= BV_STOPS[i + 1][0]) { lo = BV_STOPS[i]; hi = BV_STOPS[i + 1]; break; }
    }
    if (value <= BV_STOPS[0][0]) hi = lo;
    if (value >= BV_STOPS[BV_STOPS.length - 1][0]) lo = hi;
    const t = lo === hi ? 0 : clamp((value - lo[0]) / (hi[0] - lo[0]), 0, 1);
    const rgbParts = lo[1].map((x, i) => Math.round(x + (hi[1][i] - x) * t));
    return '#' + rgbParts.map((x) => x.toString(16).padStart(2, '0')).join('');
  }
  const tintForStar = (src) => (src.spect ? spectralTint(src.spect) : bvTint(src.bv));

  const center = constellation.center;
  const cosCenter = Math.cos(center.dec * D2R);
  const stars = constellation.stars.map((src) => {
    const deltaRa = ((src.ra - center.ra + 540) % 360) - 180;
    const px = deltaRa * D2R * cosCenter * constellation.scale;
    const py = (src.dec - center.dec) * D2R * constellation.scale;
    const hex = tintForStar(src);
    return {
      ...src,
      x: px,
      y: py,
      z: 0,
      hex,
      coreHex: mixHex(hex, '#ffffff', 0.52),
      baseSize: clamp(1.05 + (4.9 - src.mag) * 1.12, 1.05, 4.0),
      bright: src.mag < 3.8,
    };
  });
  const starById = new Map(stars.map((star) => [star.hip, star]));
  const CHART_EXTENT_X = Math.max(...stars.map((star) => Math.abs(star.x)));
  const CHART_EXTENT_Y = Math.max(...stars.map((star) => Math.abs(star.y)));
  const AVOID_STAR = constellation.avoidCardStar ? starById.get(constellation.avoidCardStar) : null;
  const AVOID_AX = AVOID_STAR ? Math.abs(AVOID_STAR.x) : 0;
  const AVOID_AY = AVOID_STAR ? Math.abs(AVOID_STAR.y) : 0;
  const CONSTELLATION_LINES = constellation.lines;
  const TRUNK_IDS = constellation.trunk;
  const STICK_LABELS = Object.fromEntries(constellation.labels.map((label) => [label.hip, label]));

  /* ------------------------------------------------------------------------
     Main-trunk path: straight constellation segments with gently rounded
     corners. Trails are sampled from this 3D path, then projected per frame,
     so a curve at a corner (and any rotation during coasting) stays smooth.
     ------------------------------------------------------------------------ */
  function buildRoundedPath(points, cornerRadius) {
    const out = [[points[0].x, points[0].y, points[0].z]];
    const steps = 7;
    for (let i = 1; i < points.length - 1; i++) {
      const prev = points[i - 1];
      const curr = points[i];
      const next = points[i + 1];
      const inVec = [prev.x - curr.x, prev.y - curr.y, prev.z - curr.z];
      const outVec = [next.x - curr.x, next.y - curr.y, next.z - curr.z];
      const inLen = Math.hypot(...inVec) || 1;
      const outLen = Math.hypot(...outVec) || 1;
      const cut = Math.min(cornerRadius, inLen * 0.28, outLen * 0.28);
      const p1 = [
        curr.x + (inVec[0] / inLen) * cut,
        curr.y + (inVec[1] / inLen) * cut,
        curr.z + (inVec[2] / inLen) * cut,
      ];
      const p3 = [
        curr.x + (outVec[0] / outLen) * cut,
        curr.y + (outVec[1] / outLen) * cut,
        curr.z + (outVec[2] / outLen) * cut,
      ];
      out.push(p1);
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        const a = (1 - t) * (1 - t);
        const b = 2 * (1 - t) * t;
        const c = t * t;
        out.push([
          a * p1[0] + b * curr.x + c * p3[0],
          a * p1[1] + b * curr.y + c * p3[1],
          a * p1[2] + b * curr.z + c * p3[2],
        ]);
      }
    }
    const last = points[points.length - 1];
    out.push([last.x, last.y, last.z]);

    const cumulative = [0];
    for (let i = 1; i < out.length; i++) {
      const a = out[i - 1];
      const b = out[i];
      cumulative.push(cumulative[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]));
    }
    return { points: out, cumulative, length: cumulative[cumulative.length - 1] };
  }

  function pointOnPath(path, s) {
    const target = clamp(s, 0, 1) * path.length;
    const cum = path.cumulative;
    let lo = 0;
    let hi = cum.length - 1;
    while (lo + 1 < hi) {
      const mid = (lo + hi) >> 1;
      if (cum[mid] <= target) lo = mid;
      else hi = mid;
    }
    const span = cum[hi] - cum[lo] || 1;
    const t = (target - cum[lo]) / span;
    const a = path.points[lo];
    const b = path.points[hi];
    return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  }

  const trunkPath = buildRoundedPath(TRUNK_IDS.map((id) => starById.get(id)), 0.055);

  /* ------------------------------------------------------------------------
     Canvas, sprites and mutable state
     ------------------------------------------------------------------------ */
  let dpr = 1;
  let sprites = new Map();

  const state = {
    w: 0,
    h: 0,
    wide: true,
    cx: 0,
    cy: 0,
    chartScale: 300,
    vp: { x: 0, y: 0, w: 0, h: 0 },
    orientation: [0, 0, 0, 1],
    omega: { x: 0, y: 0, z: 0 },
    zoom: 1,
    targetZoom: 1,
    tween: null,
    timeT: 0,
    flowPhase: null,
    flowTravelTime: 1,
    flowCycleTime: 1,
    flowTrail: 0.1,
    meteors: [],
    nextMeteor: 4.6,
    dragging: false,
    reduced: reducedQuery.matches,
  };

  let drag = null;
  let rafId = 0;
  let lastFrameTime = 0;
  let bgStars = [];
  let layoutQueued = 0;

  function makeGlowSprite(hex) {
    const size = 128;
    const sprite = document.createElement('canvas');
    sprite.width = size;
    sprite.height = size;
    const g = sprite.getContext('2d');
    const [r, gr, b] = hexToRgb(hex);
    const gradient = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, `rgba(${r},${gr},${b},0.95)`);
    gradient.addColorStop(0.10, `rgba(${r},${gr},${b},0.72)`);
    gradient.addColorStop(0.27, `rgba(${r},${gr},${b},0.28)`);
    gradient.addColorStop(0.54, `rgba(${r},${gr},${b},0.075)`);
    gradient.addColorStop(1, `rgba(${r},${gr},${b},0)`);
    g.fillStyle = gradient;
    g.fillRect(0, 0, size, size);
    return sprite;
  }

  function getSprite(hex) {
    let sprite = sprites.get(hex);
    if (!sprite) {
      sprite = makeGlowSprite(hex);
      sprites.set(hex, sprite);
    }
    return sprite;
  }

  function projectWorld(v) {
    const perspective = CAM_DISTANCE / (CAM_DISTANCE - v[2]);
    const radius = state.chartScale * state.zoom * perspective;
    return {
      x: state.cx + v[0] * radius,
      y: state.cy - v[1] * radius,
      z: v[2],
      perspective,
    };
  }

  function visualScale() {
    return clamp(state.chartScale / 400, 0.9, 1.5);
  }

  function labelScale() {
    return clamp(visualScale(), 1, 1.35);
  }

  function flowScale() {
    return clamp(visualScale(), 0.95, 1.4);
  }

  /* ------------------------------------------------------------------------
     Ambient star field — dim, sparse cosmic dust behind the chart
     ------------------------------------------------------------------------ */
  function rebuildBackgroundStars() {
    const rng = mulberry32(0x51a7c0de);
    const area = Math.max(1, state.w * state.h);
    const count = clamp(Math.round(area / 3000), 150, 640);
    const layers = [
      {
        minR: 0.42, maxR: 0.84, minA: 0.28, maxA: 0.56,
        colors: ['#97b1ce', '#b9cee3', '#84a1c0'],
        halo: 0, spark: 0,
      },
      {
        minR: 0.84, maxR: 1.32, minA: 0.40, maxA: 0.70,
        colors: ['#cbdcec', '#eedac0', '#a1c8f0', '#e4e7ed'],
        halo: 0.25, spark: 0.015,
      },
      {
        minR: 1.32, maxR: 2.05, minA: 0.56, maxA: 0.86,
        colors: ['#eef5fb', '#ffd9ab', '#ffc0a5', '#a9dbff'],
        halo: 0.92, spark: 0.14,
      },
    ];
    const starsOut = [];
    const heroes = [
      { x: 0.065, y: 0.12, color: '#dce9f6', r: 1.8, a: 0.76, phase: 0.4, freq: 0.72 },
      { x: 0.405, y: 0.085, color: '#ffe0b8', r: 1.48, a: 0.70, phase: 2.1, freq: 1.05 },
      { x: 0.515, y: 0.89, color: '#cddff2', r: 1.68, a: 0.72, phase: 4.4, freq: 0.6 },
      { x: 0.925, y: 0.34, color: '#fff0d8', r: 2.0, a: 0.80, phase: 1.3, freq: 0.83 },
      { x: 0.918, y: 0.91, color: '#aed9ff', r: 1.62, a: 0.75, phase: 3.7, freq: 1.16 },
      { x: 0.735, y: 0.075, color: '#d9e8f7', r: 1.55, a: 0.70, phase: 5.1, freq: 0.68 },
      { x: 0.045, y: 0.64, color: '#ffd6ad', r: 1.50, a: 0.72, phase: 0.9, freq: 1.0 },
      { x: 0.318, y: 0.79, color: '#c4ddf5', r: 1.60, a: 0.72, phase: 2.8, freq: 0.56 },
      { x: 0.96, y: 0.55, color: '#daeafa', r: 1.5, a: 0.68, phase: 4.9, freq: 0.91 },
      { x: 0.2, y: 0.048, color: '#cfe4f8', r: 1.32, a: 0.68, phase: 5.8, freq: 1.25 },
      { x: 0.67, y: 0.94, color: '#ffe3be', r: 1.55, a: 0.72, phase: 3.1, freq: 0.76 },
    ];
    heroes.forEach((h) => {
      starsOut.push({
        x: h.x, y: h.y, r: h.r, color: h.color, alpha: h.a,
        freq: h.freq, phase: h.phase, layer: 2, halo: true, spark: true,
      });
    });
    const remaining = Math.max(0, count - heroes.length);
    for (let i = 0; i < remaining; i++) {
      const pick = rng();
      const layer = pick < 0.62 ? 0 : pick < 0.91 ? 1 : 2;
      const L = layers[layer];
      let x = rng();
      let y = rng();
      // A soft, tilted band of denser dust gives the field some structure.
      if (i % 3 === 0) {
        x = rng();
        const centre = 0.52 + 0.25 * Math.sin(x * 2.55 + 0.35);
        y = clamp(centre + (rng() + rng() + rng() - 1.5) * 0.105, 0.015, 0.985);
      }
      starsOut.push({
        x, y,
        r: lerp(L.minR, L.maxR, Math.pow(rng(), 1.65)),
        color: L.colors[Math.floor(rng() * L.colors.length)],
        alpha: lerp(L.minA, L.maxA, rng()),
        freq: 0.45 + rng() * 1.8,
        phase: rng() * TAU,
        layer,
        halo: rng() < L.halo,
        spark: layer === 2 && rng() < L.spark,
      });
    }
    bgStars = starsOut;
  }

  /* ------------------------------------------------------------------------
     Meteors — scarce, slow and gradient-tailed
     ------------------------------------------------------------------------ */
  const METEOR_COLORS = [
    { hex: '#b9e1f7', weight: 0.58 },
    { hex: '#ffe2bd', weight: 0.27 },
    { hex: '#bfe8e3', weight: 0.15 },
  ];

  function pickMeteorColor() {
    const r = Math.random();
    let acc = 0;
    for (const item of METEOR_COLORS) {
      acc += item.weight;
      if (r <= acc) return item.hex;
    }
    return METEOR_COLORS[0].hex;
  }

  function spawnMeteor() {
    if (state.w < 40 || state.h < 40 || state.meteors.length >= 2) return;
    const dir = Math.random() < 0.5 ? 1 : -1;
    const angle = (18 + Math.random() * 21) * D2R;
    const speed = 158 + Math.random() * 82;
    const duration = 1.65 + Math.random() * 0.75;
    const travel = speed * duration;
    const top = state.wide ? 0 : (window.scrollY || window.pageYOffset || 0);
    const visibleH = state.wide ? state.h : Math.min(window.innerHeight, state.h);
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);
    let startX;
    if (dir > 0) {
      const minX = state.w * 0.015;
      const maxX = Math.max(minX, state.w * 0.94 - travel * cosA);
      startX = lerp(minX, maxX, Math.random());
    } else {
      const minX = Math.min(state.w * 0.96, travel * cosA + state.w * 0.06);
      startX = lerp(minX, state.w * 0.985, Math.random());
    }
    const minY = top + visibleH * 0.02;
    const maxY = Math.max(minY, top + visibleH * 0.87 - travel * sinA);
    const startY = lerp(minY, maxY, Math.random());
    state.meteors.push({
      sx: startX,
      sy: startY,
      vx: dir * cosA * speed,
      vy: sinA * speed,
      speed,
      duration,
      tail: 82 + Math.random() * 74,
      width: 1.05 + Math.random() * 0.45,
      peak: 0.46 + Math.random() * 0.24,
      color: pickMeteorColor(),
      t: 0,
    });
  }

  /* ------------------------------------------------------------------------
     Render passes
     ------------------------------------------------------------------------ */
  function drawAmbientStars() {
    const t = state.timeT;
    const isReduced = state.reduced;
    ctx.save();
    for (let i = 0; i < bgStars.length; i++) {
      const s = bgStars[i];
      const twinkle = isReduced ? 1 : 0.56 + 0.44 * (0.5 + 0.5 * Math.sin(t * s.freq + s.phase));
      ctx.globalAlpha = s.alpha * twinkle;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x * state.w, s.y * state.h, s.r, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < bgStars.length; i++) {
      const s = bgStars[i];
      if (!s.halo && !s.spark) continue;
      const twinkle = isReduced ? 1 : 0.56 + 0.44 * (0.5 + 0.5 * Math.sin(t * s.freq + s.phase));
      const alpha = s.alpha * twinkle;
      const x = s.x * state.w;
      const y = s.y * state.h;
      if (s.halo) {
        const glowRadius = s.r * (s.spark ? 11.5 : 8.5);
        ctx.globalAlpha = alpha * 0.34;
        ctx.drawImage(getSprite(s.color), x - glowRadius, y - glowRadius, glowRadius * 2, glowRadius * 2);
      }
      if (s.spark) {
        const length = s.r * 5.6;
        ctx.globalAlpha = alpha * 0.48;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 0.55;
        ctx.beginPath();
        ctx.moveTo(x - length, y);
        ctx.lineTo(x + length, y);
        ctx.moveTo(x, y - length * 0.82);
        ctx.lineTo(x, y + length * 0.82);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawMeteors() {
    if (!state.meteors.length) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    for (const m of state.meteors) {
      const progress = clamp(m.t / m.duration, 0, 1);
      const envelope = Math.sin(progress * Math.PI);
      if (envelope <= 0.004) continue;
      const headX = m.sx + m.vx * m.t;
      const headY = m.sy + m.vy * m.t;
      const tailLength = Math.min(m.tail, m.speed * m.t);
      const inv = 1 / (m.speed || 1);
      const tailX = headX - m.vx * inv * tailLength;
      const tailY = headY - m.vy * inv * tailLength;
      const grad = ctx.createLinearGradient(headX, headY, tailX, tailY);
      grad.addColorStop(0, rgba(m.color, m.peak * envelope));
      grad.addColorStop(0.22, rgba(m.color, m.peak * 0.52 * envelope));
      grad.addColorStop(0.62, rgba(m.color, m.peak * 0.13 * envelope));
      grad.addColorStop(1, rgba(m.color, 0));
      ctx.strokeStyle = grad;
      ctx.lineWidth = m.width * 3.0;
      ctx.globalAlpha = 0.22;
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(headX, headY);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.lineWidth = m.width;
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(headX, headY);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Where the flat chart faces the viewer. normalZ = 1 at rest, 0 edge-on,
  // −1 when looking at its back. Rotation is completely unrestricted.
  function chartViewState(orientation) {
    const normalZ = qRotate(orientation, [0, 0, 1])[2];
    return { normalZ, facing: smoothstep(-0.15, 0.3, normalZ) };
  }

  function drawConstellationLines(orientation, facing) {
    const v = visualScale();
    const lineWidth = clamp(v * 0.92, 1, 1.55);
    ctx.save();
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.setLineDash([4 * lineWidth, 5.5 * lineWidth]);
    const alpha = lerp(palette.lineAlpha[0], palette.lineAlpha[1], facing);
    ctx.strokeStyle = `rgba(${palette.line.join(',')},${alpha.toFixed(3)})`;
    for (const chain of CONSTELLATION_LINES) {
      for (let i = 0; i < chain.length - 1; i++) {
        const a = starById.get(chain[i]);
        const b = starById.get(chain[i + 1]);
        const wa = qRotate(orientation, [a.x, a.y, a.z]);
        const wb = qRotate(orientation, [b.x, b.y, b.z]);
        const pa = projectWorld(wa);
        const pb = projectWorld(wb);
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function collectProjectedStars(orientation) {
    const view = chartViewState(orientation);
    // A flat sheet is seen either from its front or its back; dim the reverse
    // side a little instead of treating individual stars as hidden on a globe.
    const frontness = 0.58 + 0.42 * view.facing;
    const list = [];
    for (const star of stars) {
      const world = qRotate(orientation, [star.x, star.y, star.z]);
      const projected = projectWorld(world);
      list.push({ star, world, projected, frontness });
    }
    list.sort((a, b) => a.world[2] - b.world[2]);
    return { entries: list, normalZ: view.normalZ };
  }

  function drawConstellationStars(entries) {
    const v = visualScale();
    const scale = v * Math.pow(state.zoom, 0.45);
    ctx.save();
    // Halos + crisp thin glints, additive.
    ctx.globalCompositeOperation = 'lighter';
    for (const entry of entries) {
      const { star, projected, frontness } = entry;
      const radius = star.baseSize * scale;
      const presence = 0.22 + 0.78 * frontness;
      const haloRadius = radius * (star.bright ? 7.6 : 6.2);
      ctx.globalAlpha = (0.34 + star.baseSize * 0.048) * presence;
      ctx.drawImage(getSprite(star.hex), projected.x - haloRadius, projected.y - haloRadius, haloRadius * 2, haloRadius * 2);
      if (star.bright) {
        ctx.globalAlpha = 0.26 * presence;
        ctx.strokeStyle = star.hex;
        ctx.lineWidth = 0.62 * clamp(v, 0.9, 1.35);
        const h = radius * 3.6;
        const vLen = radius * 3.1;
        ctx.beginPath();
        ctx.moveTo(projected.x - h, projected.y);
        ctx.lineTo(projected.x + h, projected.y);
        ctx.moveTo(projected.x, projected.y - vLen);
        ctx.lineTo(projected.x, projected.y + vLen);
        ctx.stroke();
      }
    }
    // Cores.
    ctx.globalCompositeOperation = 'source-over';
    for (const entry of entries) {
      const { star, projected, frontness } = entry;
      const radius = star.baseSize * scale * (0.9 + 0.1 * frontness);
      ctx.globalAlpha = 0.3 + 0.7 * frontness;
      ctx.fillStyle = star.coreHex;
      ctx.beginPath();
      ctx.arc(projected.x, projected.y, radius, 0, TAU);
      ctx.fill();
      if (star.bright) {
        ctx.globalAlpha = (0.3 + 0.7 * frontness) * 0.9;
        ctx.fillStyle = '#fffdf8';
        ctx.beginPath();
        ctx.arc(projected.x, projected.y, radius * 0.44, 0, TAU);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawStarLabels(entries, normalZ) {
    if (normalZ <= 0.12) return;
    const scale = labelScale();
    const labelPresence = smoothstep(0.12, 0.55, normalZ);
    ctx.save();
    ctx.font = '500 ' + (9.5 * scale).toFixed(2) + 'px "SFMono-Regular", "Cascadia Mono", Consolas, monospace';
    ctx.textBaseline = 'middle';
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0.06em';
    for (const entry of entries) {
      const spec = STICK_LABELS[entry.star.hip];
      if (!spec) continue;
      const x = entry.projected.x;
      const y = entry.projected.y;
      const fx = x + spec.dx * scale;
      const fy = y + spec.dy * scale;
      const dir = spec.align === 'right' ? -1 : 1;
      ctx.globalAlpha = 0.64 * labelPresence;
      ctx.textAlign = spec.align;
      ctx.fillStyle = palette.label;
      ctx.fillText(spec.text, fx, fy);
      ctx.globalAlpha = 0.33 * labelPresence;
      ctx.strokeStyle = palette.labelRule;
      ctx.lineWidth = 0.7 * scale;
      ctx.beginPath();
      ctx.moveTo(x + dir * 7.5 * scale, y - 4.5 * scale);
      ctx.lineTo(x + dir * 13 * scale, y + (spec.dy < 0 ? -5 : 5.5) * scale);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawFlowParticle(progress, direction, hex, envelope, trailFactor) {
    if (envelope <= 0.008) return;
    const sHead = direction === 1 ? progress : 1 - progress;
    const trailLength = state.flowTrail * trailFactor;
    const segments = 22;
    const scale = flowScale();
    let prev = null;
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    for (let i = 0; i <= segments; i++) {
      const k = i / segments;
      const s = clamp(sHead - direction * trailLength * (1 - k), 0, 1);
      const p = projectWorld(qRotate(state.orientation, pointOnPath(trunkPath, s)));
      if (prev) {
        ctx.strokeStyle = rgba(hex, Math.pow(k, 1.85) * 0.80 * envelope);
        ctx.lineWidth = (0.34 + 1.40 * Math.pow(k, 1.6)) * scale;
        ctx.beginPath();
        ctx.moveTo(prev.x, prev.y);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      }
      prev = p;
    }
    if (prev) {
      const glowRadius = 8.4 * scale;
      ctx.globalAlpha = 0.88 * envelope;
      ctx.drawImage(getSprite(hex), prev.x - glowRadius, prev.y - glowRadius, glowRadius * 2, glowRadius * 2);
      ctx.globalAlpha = envelope;
      ctx.fillStyle = mixHex(hex, '#ffffff', 0.7);
      ctx.beginPath();
      ctx.arc(prev.x, prev.y, 1.92 * scale, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  function drawFlow() {
    ctx.save();
    if (state.reduced) {
      // A still frame of the same composition: both lights present, no motion.
      drawFlowParticle(0.32, 1, palette.flowA, 1, 0.62);
      drawFlowParticle(0.68, -1, palette.flowB, 1, 0.62);
      ctx.restore();
      return;
    }
    const phase = state.flowPhase * state.flowCycleTime;
    if (phase < state.flowTravelTime) {
      const progress = phase / state.flowTravelTime;
      const envelope = Math.min(smoothstep(0, 0.055, progress), 1 - smoothstep(0.925, 1, progress));
      drawFlowParticle(progress, 1, palette.flowA, envelope, 1);
      drawFlowParticle(progress, -1, palette.flowB, envelope, 1);
    }
    ctx.restore();
  }

  function render() {
    if (!state.w || !state.h || !canvas.width || !canvas.height) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, state.w, state.h);

    drawAmbientStars();
    drawMeteors();

    // On phone layouts the chart is clipped to its reading window. On desktop
    // and tablet it fills the viewport edge to edge.
    ctx.save();
    if (!state.wide) {
      ctx.beginPath();
      ctx.rect(state.vp.x, state.vp.y, state.vp.w, state.vp.h);
      ctx.clip();
    }
    const orientation = state.orientation;
    const view = chartViewState(orientation);
    drawConstellationLines(orientation, view.facing);
    const projectedStars = collectProjectedStars(orientation);
    drawConstellationStars(projectedStars.entries);
    drawStarLabels(projectedStars.entries, projectedStars.normalZ);
    drawFlow();
    ctx.restore();
  }

  /* ------------------------------------------------------------------------
     Layout: one-screen stage on wide screens, reading window on narrow ones
     ------------------------------------------------------------------------ */
  function setPortalPosition(el, x, y) {
    el.style.left = x.toFixed(1) + 'px';
    el.style.top = y.toFixed(1) + 'px';
  }

  function clearPortalPositions() {
    Object.values(portalEls).forEach((el) => {
      el.style.removeProperty('left');
      el.style.removeProperty('top');
    });
  }

  function positionPortals() {
    const pad = Math.max(22, state.w * 0.025);
    const s = state.chartScale;
    const cardRect = profile.getBoundingClientRect();
    const pageRect = page.getBoundingClientRect();
    const cardRight = cardRect.right - pageRect.left;
    const cardBottom = cardRect.bottom - pageRect.top;
    const cardLeft = cardRect.left - pageRect.left;
    const placements = {
      works: {
        x: state.cx - 0.70 * s,
        y: state.cy + 0.055 * s,
      },
      notes: {
        x: state.cx + 0.12 * s,
        y: state.cy + 0.38 * s,
      },
      signal: {
        x: state.cx + 0.34 * s,
        y: state.cy - 0.30 * s,
      },
    };
    Object.entries(portalEls).forEach(([name, el]) => {
      const place = placements[name];
      const width = el.offsetWidth;
      const height = el.offsetHeight;
      let x = clamp(place.x, pad, Math.max(pad, state.w - pad - width));
      let y = place.y;
      // Never tuck a chip underneath the profile card.
      if (x < cardRight + 16 && x + width > cardLeft - 16) {
        y = Math.max(y, cardBottom + 16);
      }
      let maxY = state.h - pad - 8 - height;
      // Tall shapes (e.g. Cancer) enlarge chartScale enough that a chip could
      // otherwise sit on the footer. Only the footer/control that shares the
      // chip's horizontal span limits its bottom edge; this leaves the
      // Aquarius handoff positions untouched.
      for (const node of [document.querySelector('.controls'), document.querySelector('.filing')]) {
        if (!node) continue;
        const box = node.getBoundingClientRect();
        const left = box.left - pageRect.left;
        const right = box.right - pageRect.left;
        const top = box.top - pageRect.top;
        if (x < right + 12 && x + width > left - 12) maxY = Math.min(maxY, top - 12 - height);
      }
      y = clamp(y, pad, Math.max(pad, maxY));
      setPortalPosition(el, x, y);
    });
  }

  function computeLayout() {
    const wide = wideQuery.matches;
    state.wide = wide;
    page.dataset.layout = wide ? 'wide' : 'stacked';

    const pageRect = page.getBoundingClientRect();
    const nextW = Math.max(1, Math.round(pageRect.width));
    let nextH;
    if (wide) {
      nextH = Math.max(1, Math.round(pageRect.height));
    } else {
      // Use the border box only. Reading scrollHeight here would include the
      // absolutely positioned canvas itself and create a feedback loop.
      nextH = Math.max(1, Math.round(pageRect.height));
    }

    const nextDpr = Math.min(window.devicePixelRatio || 1, wide ? 2 : 1.75);
    const prevW = state.w;
    const prevH = state.h;
    state.w = nextW;
    state.h = nextH;
    dpr = nextDpr;

    if (canvas.width !== Math.round(nextW * dpr) || canvas.height !== Math.round(nextH * dpr)) {
      canvas.width = Math.round(nextW * dpr);
      canvas.height = Math.round(nextH * dpr);
    }
    canvas.style.width = nextW + 'px';
    canvas.style.height = nextH + 'px';

    if (wide) {
      // Fit the whole constellation as large as the screen allows. Desktop and
      // tablet are immersive: the canvas is the viewport, and all UI floats on it.
      const fitPadX = nextW >= 1200 ? 72 : 48;
      const halfPadX = fitPadX / 2;
      const fitPadY = 40;
      let scale = Math.min(
        (nextW - fitPadX) / (2 * CHART_EXTENT_X),
        (nextH - fitPadY) / (2 * CHART_EXTENT_Y),
      );
      const cy = nextW < nextH ? nextH * 0.58 : nextH * 0.5;
      let cx = nextW * 0.5;
      // Portrait tablets: the available vertical half-extent around cy may be
      // smaller than the generic (H − 40) fit for a tall constellation, so
      // constrain it explicitly and keep the whole shape inside the viewport.
      if (nextW < nextH) {
        scale = Math.min(scale, Math.max(40, cy - 14) / CHART_EXTENT_Y, Math.max(40, nextH - cy - 14) / CHART_EXTENT_Y);
      }
      // Aquarius handoff: on short/landscape tablets the card can reach the
      // bright β star; right-anchor the chart and trim just enough to keep β
      // and its label clear of the glass card. Other shapes use the plain fit.
      const cardBox = profile.getBoundingClientRect();
      const cardRight = cardBox.right - pageRect.left;
      const cardBottom = cardBox.bottom - pageRect.top;
      const cardTop = cardBox.top - pageRect.top;
      // Only the 768–1100px tablet band uses this legacy β-avoidance fit.
      // Wider desktop layouts keep the chart perfectly centred; the wider,
      // more transparent card lets any halo overlap read quietly underneath.
      if (AVOID_STAR && nextW <= 1100) {
        const avoidX = cx - AVOID_AX * scale;
        const avoidY = cy - AVOID_AY * scale;
        const avoidNearCard =
          avoidX - 24 < cardRight + 16 && avoidY + 24 > cardTop - 16 && avoidY - 24 < cardBottom + 16;
        if (avoidNearCard) {
          const available = nextW - halfPadX - cardRight - 26;
          scale = Math.max(160, Math.min(scale, available / (CHART_EXTENT_X + AVOID_AX)));
          cx = nextW - halfPadX - CHART_EXTENT_X * scale;
        }
      }
      state.chartScale = scale;
      state.cx = cx;
      state.cy = cy;
      state.vp = { x: 0, y: 0, w: nextW, h: nextH };
      positionPortals();
    } else {
      clearPortalPositions();
      const vpRect = viewport.getBoundingClientRect();
      const x = vpRect.left - pageRect.left;
      const y = vpRect.top - pageRect.top;
      state.vp = { x, y, w: vpRect.width, h: vpRect.height };
      state.cx = x + vpRect.width / 2;
      state.cy = y + vpRect.height * 0.5;
      // Fit by BOTH dimensions inside the phone reading window; Aquarius stays
      // width-limited as in the handoff, while tall shapes (Cancer, Scorpius…)
      // no longer crop at the window's top and bottom.
      state.chartScale = Math.max(50, Math.min(
        (vpRect.width - 36) / (2 * CHART_EXTENT_X),
        (vpRect.height - 20) / (2 * CHART_EXTENT_Y),
      ));
    }

    // Flow speed stays close to the meteors' pixel speed on every screen size.
    const nextTravel = trunkPath.length / (FLOW_SCREEN_SPEED / state.chartScale);
    const nextCycle = nextTravel + FLOW_REST;
    if (state.flowPhase === null) state.flowPhase = (0.28 * nextTravel) / nextCycle;
    state.flowTravelTime = nextTravel;
    state.flowCycleTime = nextCycle;
    state.flowTrail = clamp(FLOW_TRAIL_PX / (trunkPath.length * state.chartScale), FLOW_TRAIL_MIN, FLOW_TRAIL_MAX);

    page.style.setProperty('--map-x', state.cx.toFixed(1) + 'px');
    page.style.setProperty('--map-y', state.cy.toFixed(1) + 'px');

    if (prevW !== nextW || prevH !== nextH || bgStars.length === 0) {
      rebuildBackgroundStars();
    }
    if (prevW !== nextW || prevH !== nextH) {
      state.meteors.length = 0;
      state.nextMeteor = Math.min(state.nextMeteor, 4.2);
    }
    wake();
  }

  function queueLayout() {
    if (layoutQueued) return;
    layoutQueued = requestAnimationFrame(() => {
      layoutQueued = 0;
      computeLayout();
    });
  }

  /* ------------------------------------------------------------------------
     Typewriter — AI-stream cadence, full text reserved to avoid layout shift
     Stage 1 types the person's name; after a short beat, stage 2 types the
     intro sentence. Reduced motion reveals both at once with no caret.
     ------------------------------------------------------------------------ */
  const INTRO_TEXT = intro.getAttribute('aria-label') || '';
  const NAME_TEXT = brandNameEl.getAttribute('aria-label') || '';
  const typing = {
    timer: 0,
    nameIndex: 0,
    nameDone: false,
    index: 0,
    started: false,
    done: false,
    stage: 'idle',
  };

  function finishTypingNow() {
    window.clearTimeout(typing.timer);
    typing.timer = 0;
    typing.started = true;
    typing.done = true;
    typing.nameDone = true;
    typing.nameIndex = NAME_TEXT.length;
    typing.index = INTRO_TEXT.length;
    typing.stage = 'done';
    typedNameEl.textContent = NAME_TEXT;
    typedEl.textContent = INTRO_TEXT;
    brandNameEl.classList.remove('is-waiting', 'is-typing');
    brandNameEl.classList.add('is-done');
    intro.classList.remove('is-waiting', 'is-typing');
    intro.classList.add('is-done');
  }

  function completeNameTyping() {
    typing.nameDone = true;
    typing.nameIndex = NAME_TEXT.length;
    typedNameEl.textContent = NAME_TEXT;
    typing.stage = 'pause';
    brandNameEl.classList.remove('is-typing');
    brandNameEl.classList.add('is-done');
    typing.timer = window.setTimeout(startIntroTyping, 220);
  }

  function typeNextNameCharacter() {
    if (state.reduced) {
      finishTypingNow();
      return;
    }
    typing.nameIndex += 1;
    typedNameEl.textContent = NAME_TEXT.slice(0, typing.nameIndex);
    if (typing.nameIndex >= NAME_TEXT.length) {
      completeNameTyping();
      return;
    }
    const previous = NAME_TEXT.charAt(typing.nameIndex - 1);
    const delay = previous === '·' || previous === ' ' ? 90 : 125 + Math.random() * 45;
    typing.timer = window.setTimeout(typeNextNameCharacter, delay);
  }

  function startIntroTyping() {
    if (state.reduced) {
      finishTypingNow();
      return;
    }
    typing.stage = 'intro';
    typing.index = 0;
    typing.done = false;
    typedEl.textContent = '';
    intro.classList.remove('is-waiting', 'is-done');
    intro.classList.add('is-typing');
    typing.timer = window.setTimeout(typeNextCharacter, 110);
  }

  function typeNextCharacter() {
    if (state.reduced) {
      finishTypingNow();
      return;
    }
    typing.index += 1;
    typedEl.textContent = INTRO_TEXT.slice(0, typing.index);
    if (typing.index >= INTRO_TEXT.length) {
      typing.done = true;
      typing.timer = 0;
      typing.stage = 'done';
      intro.classList.remove('is-typing');
      intro.classList.add('is-done');
      return;
    }
    const previous = INTRO_TEXT.charAt(typing.index - 1);
    const delay = previous === '，' ? 230 : previous === '。' ? 300 : previous === '、' ? 150 : 46 + Math.random() * 24;
    typing.timer = window.setTimeout(typeNextCharacter, delay);
  }

  function startTyping() {
    if (typing.started) return;
    if (state.reduced) {
      finishTypingNow();
      return;
    }
    typing.started = true;
    typing.done = false;
    typing.nameDone = false;
    typing.index = 0;
    typing.nameIndex = 0;
    typing.stage = 'name';
    typedNameEl.textContent = '';
    typedEl.textContent = '';
    brandNameEl.classList.remove('is-done', 'is-waiting');
    brandNameEl.classList.add('is-typing');
    intro.classList.remove('is-done', 'is-typing');
    intro.classList.add('is-waiting');
    typing.timer = window.setTimeout(typeNextNameCharacter, 420);
  }

  /* ------------------------------------------------------------------------
     Physics and ambient clock
     ------------------------------------------------------------------------ */
  function applyInertiaFrame(dt) {
    const w = state.omega;
    if (state.dragging || state.tween) return;
    const speed = Math.hypot(w.x, w.y, w.z);
    if (speed <= 0.00001) return;
    const delta = qFromRotationVector(w, dt);
    state.orientation = qnormalize(qMultiply(delta, state.orientation));
    const damp = Math.exp(-dt / INERTIA_TAU);
    w.x *= damp;
    w.y *= damp;
    w.z *= damp;
    if (Math.hypot(w.x, w.y, w.z) < INERTIA_STOP) {
      w.x = 0; w.y = 0; w.z = 0;
    }
  }

  function zoomEaseFrame(dt) {
    if (state.tween) return;
    const diff = state.targetZoom - state.zoom;
    if (Math.abs(diff) < 0.0004) {
      state.zoom = state.targetZoom;
      return;
    }
    state.zoom += diff * (1 - Math.exp(-dt * 13));
    if (Math.abs(state.targetZoom - state.zoom) < 0.0004) state.zoom = state.targetZoom;
  }

  function resetTweenFrame(now) {
    const tw = state.tween;
    if (!tw) return;
    const t = clamp((now - tw.start) / tw.duration, 0, 1);
    const eased = 1 - Math.pow(1 - t, 3);
    state.orientation = qSlerpToIdentity(tw.fromQ, eased);
    state.zoom = lerp(tw.fromZoom, 1, eased);
    state.targetZoom = 1;
    if (t >= 1) {
      state.orientation = [0, 0, 0, 1];
      state.zoom = 1;
      state.targetZoom = 1;
      state.omega = { x: 0, y: 0, z: 0 };
      state.tween = null;
    }
  }

  function wake() {
    if (rafId) return;
    lastFrameTime = performance.now();
    rafId = requestAnimationFrame(frame);
  }

  function frame(now) {
    rafId = 0;
    const dt = clamp((now - lastFrameTime) / 1000, 0, 0.05);
    lastFrameTime = now;
    let keepGoing = false;

    if (!state.reduced) {
      state.timeT += dt;
      state.flowPhase = (state.flowPhase + dt / state.flowCycleTime) % 1;
      resetTweenFrame(now);
      applyInertiaFrame(dt);
      zoomEaseFrame(dt);

      if (state.meteors.length < 2) {
        state.nextMeteor -= dt;
        if (state.nextMeteor <= 0) {
          spawnMeteor();
          state.nextMeteor = 6.8 + Math.random() * 8.2;
        }
      }
      for (let i = state.meteors.length - 1; i >= 0; i--) {
        state.meteors[i].t += dt;
        if (state.meteors[i].t >= state.meteors[i].duration) state.meteors.splice(i, 1);
      }
      keepGoing = true;
    } else {
      keepGoing = state.dragging;
    }

    render();

    if (keepGoing) {
      rafId = requestAnimationFrame(frame);
    } else {
      lastFrameTime = 0;
    }
  }

  /* ------------------------------------------------------------------------
     Pointer, wheel and keyboard interaction
     ------------------------------------------------------------------------ */
  function rotateByVector(vx, vy, vz, dt) {
    const speed = Math.hypot(vx, vy, vz);
    if (speed < 1e-9) return;
    const angle = speed * dt;
    const axis = [vx / speed, vy / speed, vz / speed];
    state.orientation = qnormalize(qMultiply(qAxisAngle(axis, angle), state.orientation));
  }

  function rotateFromPixels(dx, dy) {
    applyRotationVector(dy * ROT_PER_PIXEL, dx * ROT_PER_PIXEL);
  }

  function applyRotationVector(angleX, angleY) {
    const theta = Math.hypot(angleX, angleY);
    if (theta < 1e-9) return;
    const axis = [angleX / theta, angleY / theta, 0];
    state.orientation = qnormalize(qMultiply(qAxisAngle(axis, theta), state.orientation));
  }

  function onPointerDown(event) {
    if (drag) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    if (event.target.closest && event.target.closest('a, button, dialog')) return;
    if (panel.open) return;
    drag = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      lastMoveAt: performance.now(),
      vx: 0,
      vy: 0,
      touch: event.pointerType === 'touch',
    };
    state.dragging = true;
    state.omega = { x: 0, y: 0, z: 0 };
    state.tween = null;
    viewport.classList.add('is-dragging');
    try {
      viewport.setPointerCapture(event.pointerId);
    } catch {
      /* pointer capture is a convenience, never required */
    }
    try {
      viewport.focus({ preventScroll: true });
    } catch {
      /* older browsers ignore focus options */
    }
    wake();
  }

  function onPointerMove(event) {
    if (!drag || event.pointerId !== drag.id) return;
    const now = performance.now();
    let dx = event.clientX - drag.x;
    let dy = event.clientY - drag.y;
    if (dx === 0 && dy === 0) return;
    // On narrow touch layouts vertical movement belongs to page scrolling.
    if (drag.touch && !state.wide) dy = 0;
    const dt = Math.max((now - drag.lastMoveAt) / 1000, 0.004);
    drag.x = event.clientX;
    drag.y = event.clientY;
    rotateFromPixels(dx, dy);

    const fresh = now - drag.lastMoveAt < 95;
    const sampleX = (dy * ROT_PER_PIXEL) / dt;
    const sampleY = (dx * ROT_PER_PIXEL) / dt;
    const blend = fresh ? 0.34 : 1;
    drag.vx = drag.vx * (1 - blend) + sampleX * blend;
    drag.vy = drag.vy * (1 - blend) + sampleY * blend;
    drag.lastMoveAt = now;
    wake();
  }

  function endDrag(event, cancelled) {
    if (!drag || (event && event.pointerId !== drag.id)) return;
    const finished = drag;
    drag = null;
    state.dragging = false;
    viewport.classList.remove('is-dragging');
    try {
      viewport.releasePointerCapture(finished.id);
    } catch {
      /* capture may already have been released */
    }
    const fresh = performance.now() - finished.lastMoveAt < 95;
    const speed = Math.hypot(finished.vx, finished.vy);
    if (!cancelled && !state.reduced && fresh && speed > 0.08) {
      const scale = Math.min(1, MAX_INERTIA / speed);
      state.omega = { x: finished.vx * scale, y: finished.vy * scale, z: 0 };
    } else {
      state.omega = { x: 0, y: 0, z: 0 };
    }
    wake();
  }

  function onWheel(event) {
    if (!state.wide || panel.open) return;
    // Leave Ctrl+wheel alone so browser zoom still works for those who need it.
    if (event.ctrlKey) return;
    event.preventDefault();
    const delta = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY;
    state.tween = null;
    state.omega = { x: 0, y: 0, z: 0 };
    const next = clamp(state.targetZoom * Math.exp(-delta * 0.0011), 0.72, 1.8);
    state.targetZoom = next;
    if (state.reduced) state.zoom = next;
    wake();
  }

  function resetView() {
    state.omega = { x: 0, y: 0, z: 0 };
    if (state.reduced) {
      state.orientation = [0, 0, 0, 1];
      state.zoom = 1;
      state.targetZoom = 1;
      state.tween = null;
      wake();
      return;
    }
    state.tween = {
      start: performance.now(),
      duration: 560,
      fromQ: state.orientation.slice(),
      fromZoom: state.zoom,
    };
    state.targetZoom = 1;
    wake();
  }

  function onKeyDown(event) {
    if (panel.open) return;
    const stepDegrees = event.shiftKey ? 12 : 5;
    const step = stepDegrees * D2R;
    let handled = true;
    switch (event.key) {
      case 'ArrowLeft':
        state.omega = { x: 0, y: 0, z: 0 };
        state.tween = null;
        applyRotationVector(0, -step);
        break;
      case 'ArrowRight':
        state.omega = { x: 0, y: 0, z: 0 };
        state.tween = null;
        applyRotationVector(0, step);
        break;
      case 'ArrowUp':
        state.omega = { x: 0, y: 0, z: 0 };
        state.tween = null;
        applyRotationVector(-step, 0);
        break;
      case 'ArrowDown':
        state.omega = { x: 0, y: 0, z: 0 };
        state.tween = null;
        applyRotationVector(step, 0);
        break;
      case '+':
      case '=':
        state.tween = null;
        state.targetZoom = clamp(state.targetZoom * 1.12, 0.72, 1.8);
        if (state.reduced) state.zoom = state.targetZoom;
        break;
      case '-':
      case '_':
        state.tween = null;
        state.targetZoom = clamp(state.targetZoom / 1.12, 0.72, 1.8);
        if (state.reduced) state.zoom = state.targetZoom;
        break;
      case 'Home':
      case '0':
        resetView();
        break;
      default:
        handled = false;
    }
    if (handled) {
      event.preventDefault();
      wake();
    }
  }

  viewport.addEventListener('pointerdown', onPointerDown);
  viewport.addEventListener('pointermove', onPointerMove);
  viewport.addEventListener('pointerup', (event) => endDrag(event, false));
  viewport.addEventListener('pointercancel', (event) => endDrag(event, true));
  viewport.addEventListener('lostpointercapture', (event) => endDrag(event, false));
  viewport.addEventListener('keydown', onKeyDown);
  viewport.addEventListener('dblclick', (event) => {
    if (!state.wide) return;
    event.preventDefault();
    resetView();
  });

  resetLink.addEventListener('click', (event) => {
    event.preventDefault();
    resetView();
  });
  page.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('blur', () => {
    if (drag) endDrag(null, true);
  });

  /* ------------------------------------------------------------------------
     Research drawer + deep links (#works / #notes / #signal)
     ------------------------------------------------------------------------ */
  const PANELS = CONTENT.panels;

  function makeEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  // Accept the URL styles a person would paste into content.js; refuse
  // executable schemes. Bare www./domains get https://, other values are
  // treated as site-relative paths or #anchors.
  // A Windows/absolute file path inside this project (for example
  // D:/work/aquarius-home-app/assets/qr/hanmm.jpg, as pasted by an editor)
  // is mapped to the corresponding site URL: /assets/qr/hanmm.jpg.
  // Browsers would otherwise read "D:" as a protocol and refuse the image.
  function localFileToSitePath(raw) {
    let value = String(raw ?? '').trim();
    if (!value) return '';
    if (/^file:/i.test(value)) {
      try {
        value = decodeURIComponent(new URL(value).pathname);
        if (/^\/[A-Za-z]:\//.test(value)) value = value.slice(1);
      } catch {
        return '';
      }
    }
    if (!/^[A-Za-z]:[\\/]/.test(value) && !value.startsWith('\\\\')) return '';
    const normalized = value.replace(/\\/g, '/');
    const marker = normalized.match(/\/(assets|fonts|css|js)\//i);
    if (!marker) return '';
    return encodeURI('/' + normalized.slice(marker.index + 1));
  }

  function normalizeHref(raw) {
    const value = String(raw ?? '').trim();
    if (!value) return '';
    const localPath = localFileToSitePath(value);
    if (localPath) return localPath;
    if (value.startsWith('//')) return 'https:' + value;
    if (/^www\./i.test(value)) return 'https://' + value;
    const scheme = value.match(/^([a-z][a-z0-9+.-]*):/i);
    if (scheme) return /^(https?|mailto|tel)$/i.test(scheme[1]) ? value : '';
    if (/^[\w-]+(\.[\w-]+)+([/?#].*)?$/i.test(value)) return 'https://' + value;
    return value.replace(/ /g, '%20');
  }

  function normalizeImageSource(raw) {
    const value = String(raw ?? '').trim();
    if (!value) return '';
    if (/^data:image\//i.test(value)) return value;
    if (/^(https?:)?\/\//i.test(value)) return value;
    // Local filesystem paths (D:/… or file://…) become /assets/… first.
    const localPath = localFileToSitePath(value);
    if (localPath) return new URL(localPath.replace(/^\/+/, ''), APP_ROOT_URL).href;
    // Relative to the project root (assets/qr/x.png) or site-root (/assets/qr/x.png).
    return new URL(value.replace(/^\/+/, '').replace(/ /g, '%20'), APP_ROOT_URL).href;
  }

  // Optional per-entry links and QR images for the Works / Notes drawers.
  // Empty arrays add nothing, so the handoff layout is unchanged until real
  // URLs and QR files are filled in js/content.js.
  function appendEntryActions(host, item) {
    const links = (Array.isArray(item.links) ? item.links : [])
      .map((link) => ({
        href: normalizeHref(link?.url),
        label: String(link?.label || '查看详情').trim(),
      }))
      .filter((link) => link.href);
    const qrs = (Array.isArray(item.qrs) ? item.qrs : [])
      .map((qr) => ({
        src: normalizeImageSource(qr?.image ?? qr?.src),
        alt: String(qr?.alt || (item.title ? item.title + '二维码' : '二维码')).trim(),
        caption: String(qr?.caption || '').trim(),
        href: normalizeHref(qr?.href),
        label: String(qr?.linkLabel || qr?.alt || (item.title ? item.title + '二维码' : '二维码')).trim(),
      }))
      .filter((qr) => qr.src);
    if (!links.length && !qrs.length) return;

    const actions = makeEl('div', 'entry-actions');
    if (links.length) {
      const wrap = makeEl('div', 'entry-links');
      for (const link of links) {
        const a = makeEl('a', 'entry-link');
        a.href = link.href;
        if (/^https?:\/\//i.test(link.href)) {
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
        }
        a.setAttribute('aria-label', (item.title ? item.title + ' · ' : '') + link.label);
        a.append(makeEl('span', '', link.label));
        a.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12 12 4M5.5 4H12v6.5"/></svg>');
        wrap.append(a);
      }
      actions.append(wrap);
    }
    if (qrs.length) {
      const qrList = makeEl('div', 'entry-qrs');
      for (const qr of qrs) {
        const figure = makeEl('figure', 'entry-qr');
        const frame = document.createElement(qr.href ? 'a' : 'span');
        frame.className = qr.href ? 'entry-qr__link' : 'entry-qr__frame';
        if (qr.href) {
          frame.href = qr.href;
          if (/^https?:\/\//i.test(qr.href)) {
            frame.target = '_blank';
            frame.rel = 'noopener noreferrer';
          }
          frame.setAttribute('aria-label', qr.label);
        }
        const img = document.createElement('img');
        img.className = 'entry-qr__img';
        img.src = qr.src;
        img.alt = qr.alt;
        img.width = 116;
        img.height = 116;
        img.loading = 'lazy';
        img.decoding = 'async';
        // Keep a quiet, readable placeholder when a configured QR file is
        // missing (e.g. the wrong folder) instead of silently hiding the block
        // or leaving a browser broken-image icon. The console names the path.
        img.addEventListener('error', () => {
          console.warn('[QR] 二维码图片加载失败，请检查 image 路径：' + qr.src);
          figure.classList.add('is-missing');
          if (frame.tagName === 'A') {
            frame.removeAttribute('href');
            frame.removeAttribute('target');
            frame.removeAttribute('rel');
            frame.removeAttribute('aria-label');
          }
          frame.replaceChildren(makeEl('span', 'entry-qr__fallback', '二维码待更新'));
        }, { once: true });
        frame.append(img);
        figure.append(frame);
        if (qr.caption) figure.append(makeEl('figcaption', 'entry-qr__caption', qr.caption));
        qrList.append(figure);
      }
      actions.append(qrList);
    }
    host.append(actions);
  }

  function renderPanelBody(name, entry, host) {
    host.replaceChildren();
    if (name === 'works' || name === 'notes') {
      const isWorks = name === 'works';
      const list = makeEl('ol', isWorks ? 'work-list' : 'note-list');
      for (const item of entry.items || []) {
        if (isWorks) {
          const li = makeEl('li', 'work');
          const meta = makeEl('div', 'work__meta');
          meta.append(makeEl('span', '', item.index), makeEl('span', '', item.meta));
          const h3 = makeEl('h3');
          h3.append(item.title + ' ');
          h3.append(makeEl('span', '', item.en));
          const tags = makeEl('ul', 'tags');
          tags.setAttribute('aria-label', '涉及工作');
          (item.tags || []).forEach((tag) => tags.append(makeEl('li', '', tag)));
          li.append(meta, h3, makeEl('p', '', item.text), tags);
          appendEntryActions(li, item);
          list.append(li);
        } else {
          const li = makeEl('li', 'note');
          const meta = makeEl('div', 'note__meta');
          const time = makeEl('time', '', item.dateLabel);
          time.setAttribute('datetime', item.date);
          meta.append(time, makeEl('span', '', item.kind));
          li.append(meta, makeEl('h3', '', item.title), makeEl('p', '', item.text));
          appendEntryActions(li, item);
          list.append(li);
        }
      }
      host.append(list);
      if (entry.foot) host.append(makeEl('p', 'panel__foot', entry.foot));
    } else if (name === 'signal') {
      const link = makeEl('a', 'mail-link');
      link.href = 'mailto:' + entry.email;
      link.append(makeEl('span', '', entry.email));
      link.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 15 15 5M6.5 5H15v8.5"/></svg>');
      const facts = makeEl('dl', 'contact-facts');
      for (const fact of entry.facts || []) {
        const row = makeEl('div');
        row.append(makeEl('dt', '', fact.term), makeEl('dd', '', fact.detail));
        facts.append(row);
      }
      host.append(link, makeEl('p', 'contact-reply', entry.reply), facts);
    }
  }
  let activeTrigger = null;
  let lastTrigger = null;

  function stripPanelHash() {
    if (Object.values(PANELS).some((entry) => entry.hash === window.location.hash)) {
      const clean = new URL(window.location.href);
      clean.hash = '';
      window.history.replaceState(null, '', clean.href);
    }
  }

  function openPanel(name, trigger, writeHash = true) {
    const entry = PANELS[name];
    if (!entry) return;
    if (drag) endDrag(null, true);
    lastTrigger = trigger || portalEls[name] || activeTrigger || null;
    activeTrigger = portalEls[name] || activeTrigger;
    panelKicker.textContent = entry.kicker;
    panelTitle.textContent = entry.title;
    panelDeck.textContent = entry.deck;
    renderPanelBody(name, entry, panelBody);
    panel.dataset.panel = name;
    panel.querySelector('.panel__content').scrollTop = 0;
    if (!panel.open) panel.showModal();
    root.classList.add('modal-open');
    if (writeHash) window.history.replaceState(null, '', entry.hash);
    panelClose.focus({ preventScroll: true });
  }

  function closePanel() {
    if (panel.open) panel.close();
  }

  Object.entries(portalEls).forEach(([name, el]) => {
    el.addEventListener('click', (event) => {
      event.preventDefault();
      activeTrigger = el;
      openPanel(name, el, true);
    });
  });
  panelClose.addEventListener('click', (event) => {
    event.preventDefault();
    closePanel();
  });
  panel.addEventListener('click', (event) => {
    if (event.target === panel) closePanel();
  });
  panel.addEventListener('close', () => {
    root.classList.remove('modal-open');
    stripPanelHash();
    const target = lastTrigger || portalEls[panel.dataset.panel] || null;
    if (target && typeof target.focus === 'function') {
      try {
        target.focus({ preventScroll: true });
      } catch {
        /* focus options are optional */
      }
    }
  });
  window.addEventListener('hashchange', () => {
    const hash = window.location.hash;
    const match = Object.entries(PANELS).find(([, entry]) => entry.hash === hash);
    if (match) {
      if (!panel.open || panel.dataset.panel !== match[0]) openPanel(match[0], portalEls[match[0]], false);
    } else if (panel.open) {
      panel.close();
    }
  });

  /* ------------------------------------------------------------------------
     Reduced-motion preference and motion clock
     ------------------------------------------------------------------------ */
  function applyMotionPreference(reduced, initial = false) {
    state.reduced = reduced;
    root.classList.toggle('is-reduced', reduced);
    if (reduced) {
      finishTypingNow();
      state.omega = { x: 0, y: 0, z: 0 };
      state.tween = null;
      state.meteors.length = 0;
      state.zoom = state.targetZoom;
      state.dragging = false;
      drag = null;
      viewport.classList.remove('is-dragging');
    } else if (!initial) {
      state.nextMeteor = Math.max(state.nextMeteor, 3.8);
    }
    wake();
  }

  function onMotionPreferenceChange(event) {
    applyMotionPreference(event.matches, false);
  }
  if (typeof reducedQuery.addEventListener === 'function') {
    reducedQuery.addEventListener('change', onMotionPreferenceChange);
  } else if (typeof reducedQuery.addListener === 'function') {
    reducedQuery.addListener(onMotionPreferenceChange);
  }

  if (typeof wideQuery.addEventListener === 'function') {
    wideQuery.addEventListener('change', queueLayout);
  } else if (typeof wideQuery.addListener === 'function') {
    wideQuery.addListener(queueLayout);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastFrameTime = 0;
    } else {
      wake();
    }
  });

  window.addEventListener('resize', queueLayout, { passive: true });
  window.addEventListener('orientationchange', queueLayout, { passive: true });
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(queueLayout);
    observer.observe(page);
    observer.observe(viewport);
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  state.reduced = reducedQuery.matches;
  root.classList.toggle('is-reduced', state.reduced);
  if (state.reduced) {
    finishTypingNow();
  } else {
    startTyping();
  }
  computeLayout();
  wake();

  // Canvas lettering is painted by hand, so repaint once the webfonts settle.
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => wake());
  }

  // Deep link support: /index.html#works, #notes, #signal.
  const initial = Object.entries(PANELS).find(([, entry]) => entry.hash === window.location.hash);
  if (initial) {
    requestAnimationFrame(() => openPanel(initial[0], portalEls[initial[0]], false));
  }

  // A small, opt-in surface for QA and curious visitors: add ?debug to the URL.
  if (debugMode) {
    Object.defineProperty(window, '__aquarius', {
      value: {
        snapshot() {
          return {
            reduced: state.reduced,
            wide: state.wide,
            month: MONTH,
            constellation: constellation.id,
            element: constellation.element,
            stars: stars.length,
            starsExtentX: CHART_EXTENT_X,
            starsExtentY: CHART_EXTENT_Y,
            w: state.w, h: state.h, chartScale: state.chartScale, cx: state.cx, cy: state.cy,
            zoom: state.zoom, targetZoom: state.targetZoom,
            orientation: state.orientation.slice(),
            omega: { ...state.omega },
            euler: eulerDegrees(state.orientation),
            normalZ: qRotate(state.orientation, [0, 0, 1])[2],
            tweening: Boolean(state.tween),
            dragging: state.dragging,
            flowPhase: state.flowPhase,
            flowTravelTime: state.flowTravelTime,
            flowCycleTime: state.flowCycleTime,
            flowTrail: state.flowTrail,
            trunkLength: trunkPath.length,
            backgroundStars: bgStars.length,
            meteors: state.meteors.length,
            typing: { ...typing },
            nameText: typedNameEl.textContent,
            introText: typedEl.textContent,
            panel: panel.open ? panel.dataset.panel : null,
            dpr,
          };
        },
      },
      enumerable: false,
    });
  }
})();
