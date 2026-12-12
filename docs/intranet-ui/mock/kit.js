// Piesele kitului, transcrise din handoff/kit/components/*/preview.html.
// Șirurile de clase sunt cele din kit; aici sunt doar puse în funcții, ca ecranele să le refolosească.

const Q = new URLSearchParams(location.search);
// Parametrii vin și prin hash (screen.html#u3-list-ro): într-un artifact, query string-ul nu trece.
{
  const [hs, hstate, hlang] = location.hash.slice(1).split('-');
  if (hs) { Q.set('s', hs); if (hstate) Q.set('state', hstate); if (hlang) Q.set('lang', hlang); }
}
const LANG = Q.get('lang') === 'en' ? 'en' : 'ro';
const t = (ro, en) => (LANG === 'en' ? en : ro);
// Cifre: punct la mii în română, virgulă în engleză.
const num = (x) => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, LANG === 'en' ? ',' : '.');
const ic = (name, cls = '') => `<i data-lucide="${name}" class="${cls}" aria-hidden="true"></i>`;
const FOCUS = 'outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50';

/* ---------- Button (shadcn new-york-v4 + mărimile kitului) ---------- */
const BTN_BASE = 'inline-flex shrink-0 items-center justify-center text-sm font-medium whitespace-nowrap transition-all outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0';
const BTN_V = {
  default: 'bg-primary text-primary-foreground hover:bg-primary/90',
  secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
  outline: 'border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50',
  ghost: 'hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50',
};
const SVG4 = "[&_svg:not([class*='size-'])]:size-4";
const BTN_S = {
  default: `h-9 gap-2 rounded-md px-4 py-2 has-[>svg]:px-3 ${SVG4}`,
  sm: `h-8 gap-1.5 rounded-md px-3 has-[>svg]:px-2.5 ${SVG4}`,
  'icon-sm': `size-8 rounded-md ${SVG4}`,
  cta: "h-(--size-cta) w-full gap-0.5 rounded-lg px-6 user-btn-lg [&_svg:not([class*='size-'])]:size-[22px]",
  'cta-sm': 'h-(--size-control) w-full gap-2 rounded-lg px-6 user-btn',
  'pill-lg': 'h-(--size-control) gap-2 rounded-full px-5 user-btn-lg',
  pill: 'h-[34.5px] gap-2 rounded-full px-5 user-btn-sm',
};
const btn = (label, { v = 'default', s = 'default', cls = '', attrs = '' } = {}) =>
  `<button type="button" data-slot="button" ${attrs} class="${BTN_BASE} ${BTN_V[v]} ${BTN_S[s]} ${cls}">${label}</button>`;

/* ---------- Badge ---------- */
const BADGE = 'inline-flex w-fit shrink-0 items-center justify-center overflow-hidden rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap';
// Stare: outline cu punct colorat și un cuvânt.
const statusBadge = (dot, word) =>
  `<span data-slot="badge" class="${BADGE} gap-1.5 border-border text-foreground"><span class="size-1.5 rounded-full ${dot}"></span>${word}</span>`;
const brandBadge = (word, dot = true) =>
  `<span data-slot="badge" class="${BADGE} gap-1.5 border-transparent bg-brand text-brand-foreground">${dot ? '<span class="size-1.5 rounded-full bg-brand-foreground"></span>' : ''}${word}</span>`;
const secondaryBadge = (word) =>
  `<span data-slot="badge" class="${BADGE} gap-1 border-transparent bg-secondary text-secondary-foreground">${word}</span>`;
// Forma de etichetă de pe user (eticheta de loc).
const tag = (word, icon = '') =>
  `<span data-slot="badge" class="inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden border border-transparent whitespace-nowrap bg-secondary text-secondary-foreground h-[23.5px] rounded-[4px] px-2 py-0 user-caption [&>svg]:size-3">${icon}${word}</span>`;

/* ---------- Avatar ---------- */
const avatar = (initials, size = 'size-8') =>
  `<span data-slot="avatar" class="relative flex ${size} shrink-0 overflow-hidden rounded-full select-none"><span class="flex size-full items-center justify-center rounded-full bg-muted ${size === 'size-6' ? 'text-xs' : 'text-sm'} text-muted-foreground">${initials}</span></span>`;

/* ---------- Input ---------- */
const INPUT = 'h-9 w-full min-w-0 rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm dark:bg-input/30 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20';
const LABEL = 'flex items-center gap-2 text-sm leading-none font-medium select-none';

/* ---------- Alert ---------- */
const alertBox = (icon, title, text, { destructive = false, cls = '' } = {}) =>
  `<div role="${destructive ? 'alert' : 'status'}" data-slot="alert" class="relative grid w-full grid-cols-[0_1fr] items-start gap-y-0.5 rounded-lg border bg-card px-4 py-3 text-sm has-[>svg]:grid-cols-[calc(var(--spacing)*4)_1fr] has-[>svg]:gap-x-3 [&>svg]:size-4 [&>svg]:translate-y-0.5 [&>svg]:text-current ${destructive ? 'text-destructive' : 'text-card-foreground'} ${cls}">${ic(icon)}<div class="col-start-2 line-clamp-1 min-h-4 font-medium tracking-tight">${title}</div>${text ? `<div class="col-start-2 text-sm ${destructive ? 'text-destructive/90' : 'text-muted-foreground'}">${text}</div>` : ''}</div>`;

/* ================= User · tipare ================= */

const TABS = [
  ['home', 'house', 'Acasă', 'Home'],
  ['crew', 'users', 'Gașcă', 'Crew'],
  ['map', 'map-pin', 'Hartă', 'Map'],
  ['profile', 'user', 'Profil', 'Profile'],
];
const tabBar = (active) =>
  `<div class="absolute inset-x-0 bottom-0"><nav aria-label="${t('Principal', 'Main')}" class="flex h-(--size-tabbar) items-start justify-between border-t border-border bg-background px-(--space-gutter-feed) pt-3">${TABS.map(
    ([id, icon, ro, en]) =>
      `<button type="button" aria-label="${t(ro, en)}" ${id === active ? 'aria-current="page"' : ''} class="group flex h-(--size-control) w-[41px] shrink-0 items-center justify-center gap-[11px] rounded-full text-foreground ${FOCUS} aria-[current=page]:w-auto aria-[current=page]:bg-primary aria-[current=page]:pr-8 aria-[current=page]:pl-5 aria-[current=page]:text-primary-foreground">${ic(icon, 'size-6 shrink-0')}<span class="user-nav hidden uppercase group-aria-[current=page]:inline">${t(ro, en)}</span></button>`
  ).join('')}</nav></div>`;

// Ecran de telefon: conținut care derulează și, opțional, bara de jos sau o zonă fixă jos.
const phone = (content, { tab = null, bottom = '', top = 'pt-[68.5px]' } = {}) =>
  `<div class="h-full overflow-y-auto [scrollbar-width:none]"><div class="${top} ${tab ? 'pb-[113px]' : 'pb-6'}">${content}</div></div>${tab ? tabBar(tab) : ''}${bottom}`;

const closeBtn = () =>
  `<div class="flex justify-end px-(--space-gutter)"><button type="button" data-slot="button" aria-label="${t('Închide', 'Close')}" class="${BTN_BASE} border shadow-xs hover:bg-accent hover:text-accent-foreground size-[31px] rounded-full border-border bg-card dark:border-border dark:bg-card">${ic('x', 'size-[18px]')}</button></div>`;

const iconBtn = (icon, label) =>
  btn(ic(icon, 'size-[18px]'), { v: 'outline', s: 'icon-sm', attrs: `aria-label="${label}"` });

// Antetul de detaliu: „înapoi” rotund și titlu cu majuscule.
const detailHeader = (title, right = '') =>
  `<header class="flex items-center gap-[11.5px] px-(--space-gutter)"><button type="button" data-slot="button" aria-label="${t('Înapoi', 'Back')}" class="${BTN_BASE} ${BTN_V.default} size-[30.5px] rounded-full">${ic('chevron-left', 'size-[18px]')}</button><h1 class="user-page-title min-w-0 flex-1 truncate uppercase">${title}</h1>${right}</header>`;

const fieldCard = (icon, label, value) =>
  `<button type="button" class="flex h-[75px] w-full items-center gap-[14.5px] rounded-[18.5px] border border-border bg-card pr-4 pl-[17.5px] text-left ${FOCUS}"><span class="flex size-[35px] shrink-0 items-center justify-center rounded-sm border border-border bg-muted text-foreground">${ic(icon, 'size-5')}</span><span class="min-w-0"><span class="user-label block uppercase text-muted-foreground">${label}</span><span class="user-field-value -mt-px block truncate">${value}</span></span></button>`;

const pageButton = (label, { arrow = true, attrs = '' } = {}) =>
  btn(`${label}${arrow ? ' ' + ic('arrow-right') : ''}`, { s: 'cta', attrs });

const pageLink = (label) =>
  `<p class="mt-[19.5px] text-center"><a href="#" class="user-btn rounded-sm text-primary ${FOCUS}">${label}</a></p>`;

const banner = (text, action) =>
  `<div class="px-(--space-gutter-feed)"><div role="status" class="flex min-h-[80px] items-center rounded-xl border border-primary bg-sunken py-[10.5px] pr-[9px] pl-[10px]">${ic('map-pin', 'size-[19px] shrink-0 fill-primary text-primary [&>circle]:fill-sunken [&>circle]:stroke-sunken')}<p class="user-caption ml-[9px] flex-1 text-muted-foreground">${text}</p><button type="button" class="user-btn-sm ml-2 inline-flex shrink-0 items-center gap-0.5 rounded-sm text-primary ${FOCUS}">${action} ${ic('arrow-right', 'size-4')}</button><button type="button" aria-label="${t('Închide', 'Close')}" class="ml-1.5 shrink-0 rounded-sm text-foreground ${FOCUS}">${ic('x', 'size-4')}</button></div></div>`;

const segmented = (label, options, chosen) =>
  `<div role="radiogroup" aria-label="${label}" class="inline-flex h-(--size-control) items-center gap-1 rounded-full border border-border bg-card px-[3.5px]">${options
    .map((o, i) => `<button type="button" role="radio" aria-checked="${i === chosen}" class="user-nav h-[33px] min-w-[53px] rounded-full px-3.5 text-muted-foreground ${FOCUS} aria-checked:bg-primary aria-checked:text-primary-foreground">${o}</button>`)
    .join('')}</div>`;

const chipRow = (label, chips, chosen) =>
  `<div role="radiogroup" aria-label="${label}" class="flex gap-(--space-chip) overflow-x-auto px-(--space-gutter) py-1 [scrollbar-width:none]">${chips
    .map(([a, b], i) => `<button type="button" role="radio" aria-checked="${i === chosen}" class="flex h-(--size-chip) w-[139.5px] shrink-0 flex-col items-center justify-center rounded-sm border border-border-strong text-foreground ${FOCUS} aria-checked:border-transparent aria-checked:bg-primary aria-checked:text-primary-foreground"><span class="user-chip">${a}</span><span class="user-meta uppercase">${b}</span></button>`)
    .join('')}</div>`;

// Card de ofertă. o = { thumb, title, sub, leftFig, leftLabel, rightTop, rightFig, rightNote, button, badge }
const offerCard = (o) =>
  `<article class="rounded-xl border border-border bg-card p-[14px]">
  <div class="flex items-center gap-[15px]">
    <div class="flex h-[118px] w-[84.5px] shrink-0 items-end rounded-sm ${o.tone || 'bg-tone-sky'} p-2 text-brand-foreground"><span class="font-heading text-[15px] leading-[15px] font-black uppercase">${o.thumb}</span></div>
    <div class="min-w-0">
      ${o.badge ? `<p class="mb-[7px]">${o.badge}</p>` : ''}
      <h3 class="user-card-title-lg">${o.title}</h3>
      <p class="user-body-sm mt-[7px] text-muted-foreground">${o.sub}</p>
    </div>
  </div>
  ${o.rightFig ? `<div class="mt-[15px] grid grid-cols-[169px_1fr] border-t border-border pt-[8px]">
    <div class="pt-[19.5px]">
      <p class="user-figure">${o.leftFig}</p>
      <p class="user-label-sm mt-[4px] uppercase text-muted-foreground">${o.leftLabel}</p>
    </div>
    <div>
      <p class="user-body-sm leading-[19.5px]! text-muted-foreground">${o.rightTop}</p>
      <p class="user-figure ${o.rightMuted ? 'text-muted-foreground' : 'text-primary'}">${o.rightFig}</p>
      <p class="user-meta mt-[4.5px] text-muted-foreground">${o.rightNote}</p>
    </div>
  </div>` : (o.body ? `<p class="user-body-card mt-[15px] border-t border-border pt-[12px] text-subtle-foreground">${o.body}</p>` : '')}
  ${o.button || ''}
</article>`;

const cardButton = (label, attrs = '') => btn(label, { s: 'pill-lg', cls: 'mt-[14px] w-full', attrs });

// Stările de rețea de pe user: Alert din shadcn, pe tema user.
const netAlert = (kind, text) =>
  `<div class="px-(--space-gutter-feed)">${alertBox(
    kind === 'offline' ? 'wifi-off' : 'clock',
    kind === 'offline' ? t('Fără rețea', 'No connection') : t('Se trimite când revii', 'Sends when you’re back online'),
    text
  )}</div>`;

const mapPlaceholder = (h, inner = '') =>
  `<div class="relative ${h} border-y border-dashed border-border-strong bg-sunken"><div class="flex h-full flex-col items-center justify-center gap-1 px-8 text-center">${ic('map', 'size-6 text-muted-foreground')}<p class="user-label uppercase text-muted-foreground">${t('Hartă · placeholder', 'Map · placeholder')}</p><p class="user-meta text-muted-foreground">${t('Modelul 3D vine separat.', 'The 3D model comes separately.')}</p></div>${inner}</div>`;

/* ================= Admin · tipare ================= */

const CARD = 'flex flex-col rounded-xl border bg-card py-6 text-card-foreground shadow-sm';
const CARD_HEADER = '@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-2 px-6 has-data-[slot=card-action]:grid-cols-[1fr_auto]';
const cardHeader = (title, desc, action = '') =>
  `<div data-slot="card-header" class="${CARD_HEADER}"><div data-slot="card-title" class="leading-none font-semibold">${title}</div>${desc ? `<div data-slot="card-description" class="text-sm text-muted-foreground">${desc}</div>` : ''}${action ? `<div data-slot="card-action" class="col-start-2 row-span-2 row-start-1 self-start justify-self-end">${action}</div>` : ''}</div>`;

// Tendința: semn, valoare și săgeată.
const trend = (text, up = true) =>
  `<span data-slot="badge" class="${BADGE} gap-1 border-border text-foreground [&>svg]:size-3">${ic(up ? 'trending-up' : 'trending-down')}${text}</span>`;

const statCard = ({ name, value, unit = '', trendBadge = '', foot = '' }) =>
  `<div data-slot="card" class="${CARD} gap-4">
  <div data-slot="card-header" class="${CARD_HEADER}">
    <div data-slot="card-description" class="text-sm text-muted-foreground">${name}</div>
    <div data-slot="card-title" class="admin-kpi tabular-nums">${value}${unit ? `<span class="admin-label ml-1 text-muted-foreground">${unit}</span>` : ''}</div>
    ${trendBadge ? `<div data-slot="card-action" class="col-start-2 row-span-2 row-start-1 self-start justify-self-end">${trendBadge}</div>` : ''}
  </div>
  <div data-slot="card-footer" class="flex items-center px-6"><p class="admin-caption text-muted-foreground">${foot}</p></div>
</div>`;

const NAV = [
  ['a1', 'radio', 'Live', 'Live'],
  ['a2', 'ticket', 'Ofertă nouă', 'New offer'],
  ['a3', 'chart-column', 'Rezultate', 'Results'],
];
const adminShell = ({ active, crumb, right = '', title, context, main }) =>
  `<div class="flex min-h-screen bg-background">
<aside class="flex w-(--size-sidebar) shrink-0 flex-col border-r border-sidebar-border bg-sidebar">
  <div class="flex h-(--size-topbar) items-center gap-2 border-b border-sidebar-border px-5"><span class="admin-heading">${t('Intranetul festivalului', 'Festival intranet')}</span></div>
  <div class="px-5 pt-5 pb-2"><p class="admin-caption text-muted-foreground">${t('Activare', 'Activation')}</p><p class="admin-label">${t('Terenul de padel BT', 'BT padel court')}</p></div>
  <nav aria-label="${t('Panou', 'Dashboard')}" class="grid gap-1 px-3 py-2">${NAV.map(
    ([id, icon, ro, en]) =>
      `<a href="#" ${id === active ? 'aria-current="page"' : ''} class="admin-label flex h-9 items-center gap-2.5 rounded-md px-3 text-sidebar-foreground outline-none hover:bg-sidebar-accent focus-visible:ring-[3px] focus-visible:ring-sidebar-ring/50 aria-[current=page]:bg-sidebar-primary aria-[current=page]:text-sidebar-primary-foreground">${ic(icon, 'size-4')}${t(ro, en)}</a>`
  ).join('')}</nav>
  <div class="mt-auto flex items-center gap-3 border-t border-sidebar-border px-5 py-4">${avatar('AP')}<div><p class="admin-label">Ana Pop</p><p class="admin-caption text-muted-foreground">${t('Brand manager, BT', 'Brand manager, BT')}</p></div></div>
</aside>
<div class="flex min-w-0 flex-1 flex-col">
<header class="flex h-(--size-topbar) shrink-0 items-center justify-between border-b bg-background px-(--space-admin-pad)">
  <nav aria-label="${t('Ești aici', 'You are here')}" class="admin-body flex items-center gap-2 text-muted-foreground">${t('Terenul de padel BT', 'BT padel court')} ${ic('chevron-right', 'size-4')} <span class="admin-label text-foreground">${crumb}</span></nav>
  <div class="flex items-center gap-3">${right}</div>
</header>
<main class="flex-1 bg-sunken p-(--space-admin-pad)">
  <div class="mb-(--space-admin-pad)"><h1 class="admin-title">${title}</h1><p class="admin-body text-muted-foreground">${context}</p></div>
  ${main}
</main>
</div>
</div>`;

// Pâlnia: lățimea barei e față de primul pas; procentul scris e față de pasul de dinainte.
const funnelRow = ({ name, def, width, value, pct, last = false, extra = '' }) =>
  `<div class="grid grid-cols-[236px_1fr_128px] items-center gap-4">
  <div><p class="admin-label flex items-center gap-2">${name}${extra}</p><p class="admin-caption text-muted-foreground">${def}</p></div>
  <div class="h-7 rounded-sm bg-muted">${width > 0 ? `<div class="h-full rounded-sm ${last ? 'bg-brand outline outline-1 -outline-offset-1 outline-foreground' : 'bg-primary'}" style="width:${width}%"></div>` : ''}</div>
  <div class="text-right"><p class="admin-heading tabular-nums">${value}</p><span class="admin-caption inline-flex items-center gap-1 whitespace-nowrap text-muted-foreground">${pct}</span></div>
</div>`;

// Grafic cu bare, în stilul ChartStyle: negru = azi, roz cu contur = ora în curs, linie întreruptă = ieri.
const barChart = ({ values, labels, highlight, compare, max, aria }) => {
  const W = 560, H = 220, L = 34, R = 552, B = 204, T = 14;
  const step = (R - L) / values.length;
  const bw = step * 0.56;
  const y = (v) => B - ((B - T) * v) / max;
  const grid = [0, 0.25, 0.5, 0.75, 1]
    .map((k) => {
      const yy = y(max * k).toFixed(1);
      return `<line x1="${L}" x2="${R}" y1="${yy}" y2="${yy}" class="stroke-border" stroke-width="1"/><text x="${L - 8}" y="${(+yy + 4).toFixed(1)}" text-anchor="end" class="fill-muted-foreground" style="font-size:12px;font-variant-numeric:tabular-nums">${Math.round(max * k)}</text>`;
    })
    .join('');
  const bars = values
    .map((v, i) => {
      if (v == null) return '';
      const x = (L + i * step + (step - bw) / 2).toFixed(1);
      const hl = i === highlight;
      return `<rect x="${x}" y="${y(v).toFixed(1)}" width="${bw.toFixed(1)}" height="${(B - y(v)).toFixed(1)}" rx="2" class="${hl ? 'fill-chart-3 stroke-foreground' : 'fill-chart-1'}" ${hl ? 'stroke-width="1"' : ''}/>${hl ? `<text x="${(+x + bw / 2).toFixed(1)}" y="${(y(v) - 6).toFixed(1)}" text-anchor="middle" class="fill-foreground" style="font-size:12px;font-weight:600;font-variant-numeric:tabular-nums">${v}</text>` : ''}`;
    })
    .join('');
  const line = compare
    ? `<polyline fill="none" class="stroke-chart-2" stroke-width="1.5" stroke-dasharray="4 4" points="${compare.map((v, i) => `${(L + i * step + step / 2).toFixed(1)},${y(v).toFixed(1)}`).join(' ')}"/>`
    : '';
  const xl = labels
    .map((l, i) => (l ? `<text x="${(L + i * step + step / 2).toFixed(1)}" y="${H - 1}" text-anchor="middle" class="fill-muted-foreground" style="font-size:12px;font-variant-numeric:tabular-nums">${l}</text>` : ''))
    .join('');
  return `<svg viewBox="0 0 ${W} ${H}" class="w-full" role="img" aria-label="${aria}">${grid}${bars}${line}${xl}</svg>`;
};

const legend = (items) =>
  `<div class="flex flex-wrap items-center gap-4">${items
    .map(([kind, word]) => {
      const mark = kind === 'bar' ? '<span class="size-2.5 rounded-[2px] bg-chart-1"></span>' : kind === 'hl' ? '<span class="size-2.5 rounded-[2px] bg-chart-3 outline outline-1 -outline-offset-1 outline-foreground"></span>' : '<span class="w-4 border-t-[1.5px] border-dashed border-chart-2"></span>';
      return `<span class="admin-caption inline-flex items-center gap-1.5 text-muted-foreground">${mark}${word}</span>`;
    })
    .join('')}</div>`;

/* ================= Adăugate după comentariile din 12 dec ================= */

// Switch din shadcn, cu clasa schimbată de kit pe user (pista oprită: border-strong/60).
const switchEl = (id, on, label) =>
  `<button type="button" role="switch" id="${id}" data-slot="switch" aria-checked="${on}" aria-label="${label}" data-state="${on ? 'checked' : 'unchecked'}" class="peer inline-flex h-[1.15rem] w-8 shrink-0 items-center rounded-full border border-transparent shadow-xs transition-all outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 data-[state=checked]:bg-primary data-[state=unchecked]:bg-input dark:data-[state=unchecked]:bg-border-strong/60"><span data-slot="switch-thumb" data-state="${on ? 'checked' : 'unchecked'}" class="pointer-events-none block size-4 rounded-full bg-background ring-0 transition-transform data-[state=checked]:translate-x-[calc(100%-2px)] data-[state=unchecked]:translate-x-0 dark:data-[state=checked]:bg-primary-foreground dark:data-[state=unchecked]:bg-foreground"></span></button>`;

// Rând de setare: etichetă, rând de ajutor și un control la dreapta.
const settingRow = (title, help, control) =>
  `<div class="flex items-center gap-3 border-t border-border py-3 first:border-t-0"><div class="min-w-0 flex-1"><p class="user-btn">${title}</p>${help ? `<p class="user-meta text-muted-foreground">${help}</p>` : ''}</div>${control}</div>`;

// Culoarea fiecărui om din gașcă. Abatere cerută de la regula kitului „nu colora avatarele pe tonuri”.
const PEOPLE = {
  MA: ['Mara', 'tone-yellow'],
  VL: ['Vlad', 'tone-sky'],
  IO: ['Ioana', 'tone-violet'],
  TU: ['Tudor', 'success'],
  AN: ['Ana', 'brand'],
};
const personAvatar = (initials, size = 'size-8') =>
  `<span data-slot="avatar" class="relative flex ${size} shrink-0 overflow-hidden rounded-full select-none"><span class="flex size-full items-center justify-center rounded-full bg-${PEOPLE[initials][1]} ${size === 'size-6' ? 'text-xs' : 'text-sm'} font-bold text-brand-foreground">${initials}</span></span>`;
// Clasele de culoare, scrise întregi ca Tailwind să le găsească:
// bg-tone-yellow bg-tone-sky bg-tone-violet bg-success bg-brand text-tone-yellow text-tone-sky text-tone-violet text-success text-brand

// Ilustrație: căști de astronaut stilizate, în culorile kitului. Plat, fără degradeuri.
const helmets = () => {
  const one = (x, y, r, color) => `<g transform="translate(${x} ${y})">
    <rect x="${-r * 0.62}" y="${r * 0.72}" width="${r * 1.24}" height="${r * 0.42}" rx="${r * 0.14}" class="fill-${color} stroke-background" stroke-width="3"/>
    <circle cx="${-r * 0.98}" cy="${r * 0.08}" r="${r * 0.2}" class="fill-${color} stroke-background" stroke-width="3"/>
    <circle cx="${r * 0.98}" cy="${r * 0.08}" r="${r * 0.2}" class="fill-${color} stroke-background" stroke-width="3"/>
    <circle r="${r}" class="fill-${color} stroke-background" stroke-width="3"/>
    <rect x="${-r * 0.7}" y="${-r * 0.46}" width="${r * 1.4}" height="${r * 1.02}" rx="${r * 0.46}" class="fill-background"/>
    <path d="M ${-r * 0.42} ${-r * 0.2} q ${r * 0.12} ${-r * 0.14} ${r * 0.34} ${-r * 0.14}" fill="none" class="stroke-${color}" stroke-width="${Math.max(2.5, r * 0.09)}" stroke-linecap="round"/>
  </g>`;
  // fill-brand fill-tone-yellow fill-tone-sky fill-tone-violet fill-success fill-foreground stroke-brand stroke-tone-yellow stroke-tone-sky stroke-tone-violet stroke-success stroke-foreground
  return `<svg viewBox="0 0 353 150" class="mx-auto block w-full max-w-[353px]" role="img" aria-label="${t('Căști de astronaut în mai multe culori', 'Astronaut helmets in several colours')}">
    ${one(46, 92, 30, 'tone-violet')}${one(304, 96, 28, 'success')}${one(98, 66, 36, 'tone-sky')}${one(254, 62, 34, 'tone-yellow')}${one(142, 108, 26, 'foreground')}${one(214, 110, 24, 'tone-violet')}${one(176, 62, 46, 'brand')}
  </svg>`;
};

// Cod QR de mock: desen fix, nu se poate scana.
const qrMock = () => {
  const N = 21, cell = 8;
  let seed = 7, out = '';
  const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
  const finder = (r, c) => (r < 7 && c < 7) || (r < 7 && c >= N - 7) || (r >= N - 7 && c < 7);
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    if (finder(r, c)) continue;
    if (rnd() > 0.52) out += `<rect x="${c * cell}" y="${r * cell}" width="${cell}" height="${cell}"/>`;
  }
  const eye = (x, y) => `<rect x="${x}" y="${y}" width="${7 * cell}" height="${7 * cell}"/><rect x="${x + cell}" y="${y + cell}" width="${5 * cell}" height="${5 * cell}" fill="#fff"/><rect x="${x + 2 * cell}" y="${y + 2 * cell}" width="${3 * cell}" height="${3 * cell}"/>`;
  return `<svg viewBox="-8 -8 ${N * cell + 16} ${N * cell + 16}" class="size-[168px] rounded-sm" role="img" aria-label="${t('Codul QR al găștii', 'Crew QR code')}"><rect x="-8" y="-8" width="${N * cell + 16}" height="${N * cell + 16}" fill="#fff"/><g fill="#000">${out}${eye(0, 0)}${eye((N - 7) * cell, 0)}${eye(0, (N - 7) * cell)}</g></svg>`;
};

// Popup de jos, peste ecran.
const sheet = (inner) =>
  `<div data-go="start" class="absolute inset-0 bg-background/70"></div><div role="dialog" aria-modal="true" class="absolute inset-x-0 bottom-0 rounded-t-[18.5px] border-t border-border bg-card px-(--space-gutter) pt-3 pb-9"><div class="mx-auto mb-5 h-1 w-9 rounded-full bg-border-strong/60"></div>${inner}</div>`;

// Harta festivalului: neutră, în griurile kitului. Datele vin din map-data.js.
// focus = cheia unui loc din MAP.at (harta se strânge în jurul lui); highlight = terenul de padel, singurul colorat.
const venueMap = ({ focus = null, span = 230, ratio = null, pins = [], highlight = false, dy = 0, cls = '' } = {}) => {
  const M = window.MAP;
  const r = ratio || M.w / M.h;
  let vx = 0, vy = 0, vw = M.w, vh = M.h;
  if (focus) { vw = span; vh = span / r; vx = M.at[focus][0] - vw / 2; vy = M.at[focus][1] - vh / 2 + dy; }
  const [hx, hy] = M.at.padel;
  const mark = highlight ? `<circle cx="${hx}" cy="${hy}" r="${vw * 0.085}" class="fill-primary/15 stroke-primary" stroke-width="1.5" vector-effect="non-scaling-stroke"/><path d="${M.padel}" class="fill-primary"/>` : `<path d="${M.padel}" class="fill-secondary/80"/>`;
  const pinHtml = pins.map(({ at, html }) => `<span class="absolute -translate-x-1/2 -translate-y-1/2" style="left:${Math.min(77, Math.max(23, ((M.at[at][0] - vx) / vw) * 100)).toFixed(1)}%;top:${(((M.at[at][1] - vy) / vh) * 100).toFixed(1)}%">${html}</span>`).join('');
  return `<div class="relative overflow-hidden bg-background ${cls}" style="aspect-ratio:${r.toFixed(4)}"><svg viewBox="${vx.toFixed(1)} ${vy.toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}" preserveAspectRatio="xMidYMid slice" class="absolute inset-0 size-full" role="img" aria-label="${t('Harta festivalului', 'Festival map')}">
    <path d="${M.venue}" class="fill-card stroke-border" stroke-width="1" vector-effect="non-scaling-stroke"/>
    <path d="${M.grass}" class="fill-sunken"/>
    <path d="${M.paved}" class="fill-muted"/>
    <path d="${M.perim}" class="fill-none stroke-border" stroke-width="1" vector-effect="non-scaling-stroke"/>
    <path d="${M.bld}" class="fill-secondary/80"/>
    ${mark}
  </svg>${pinHtml}</div>`;
};
