// Ecranele admin (A1–A3): laptop sau tabletă, temă luminoasă. Conținutul vine din handoff/brief/ui-brief-ecrane.md.
window.RENDER = window.RENDER || {};

const DASH = '—';
const OFFER = () => t('Meci de padel cu BT', 'Padel match with BT');

/* ---------------- A1 · Activarea live ---------------- */
RENDER.a1 = (state) => {
  const nodata = state === 'nodata';
  const small = state === 'small';
  const isLive = state === 'live' || small;
  const liveBadge = isLive ? brandBadge('Live') : '';
  const bars = [34, 41, 38, 48, 55, 52, 61, 71, 69, 76, 85, 81, 92, 100];

  const liveCard = `<div data-slot="card" class="flex flex-col gap-5 rounded-xl border border-primary bg-primary py-6 text-primary-foreground shadow-sm">
    <div data-slot="card-header" class="${CARD_HEADER}">
      <div data-slot="card-description" class="text-sm text-primary-foreground/75">${t('În zonă acum', 'In the zone now')}</div>
      <div data-slot="card-title" class="admin-kpi-lg text-brand tabular-nums">${nodata || small ? DASH : '128'}</div>
      ${liveBadge ? `<div data-slot="card-action" class="col-start-2 row-span-2 row-start-1 self-start justify-self-end">${liveBadge}</div>` : ''}
    </div>
    <div data-slot="card-content" class="px-6">${
      nodata
        ? `<p class="flex h-[124px] items-center text-sm text-primary-foreground/75">${t('Încă nu avem date. Cifrele apar când intră primii oameni în zonă.', 'No data yet. Figures appear once the first people enter the zone.')}</p>`
        : small
        ? `<p class="flex h-[124px] items-center text-sm text-primary-foreground/75">${t('Prea puțini oameni în zonă ca să afișăm cifra. Apare din nou când grupul crește.', 'Too few people in the zone to show the figure. It comes back when the group grows.')}</p>`
        : `<div class="flex h-[124px] items-end gap-1" role="img" aria-label="${t('Oameni în zonă în ultima oră, din 5 în 5 minute: de la 44 la 128', 'People in the zone over the last hour, every 5 minutes: from 44 to 128')}">${bars.map((h) => `<span class="w-full rounded-[2px] bg-brand" style="height:${h}%"></span>`).join('')}</div>`
    }</div>
    <div data-slot="card-footer" class="flex items-center justify-between px-6"><p class="admin-caption text-primary-foreground/75">${nodata || small ? t('trend pe ultima oră', 'trend over the last hour') : t('+14 față de acum o oră', '+14 vs. an hour ago')}</p><p class="admin-caption text-primary-foreground/75 tabular-nums">${state === 'live' || small ? t('acum 5 s', '5 s ago') : nodata ? '' : t('actualizat la 21:04', 'updated at 21:04')}</p></div>
  </div>`;

  const chartCard = `<div data-slot="card" class="${CARD} gap-4">
    ${cardHeader(t('Vizite verificate pe oră', 'Verified visits per hour'), t('Azi față de ieri', 'Today vs. yesterday'))}
    <div data-slot="card-content" class="grid gap-3 px-6">${
      nodata
        ? `<p class="flex h-[220px] items-center justify-center text-sm text-muted-foreground">${t('Graficul apare după prima vizită verificată.', 'The chart appears after the first verified visit.')}</p>`
        : legend([['bar', t('Azi', 'Today')], ['hl', t('Ora în curs', 'Current hour')], ['line', t('Ieri', 'Yesterday')]]) +
          barChart({ values: [12, 18, 26, 31, 44, 52, 61, 58, 49, 35, null, null], compare: [10, 15, 22, 30, 38, 47, 55, 60, 52, 44, 31, 18], labels: ['12', '', '14', '', '16', '', '18', '', '20', '', '22', ''], highlight: 9, max: 80, aria: t('Vizite verificate pe oră, azi față de ieri. Ora în curs: 35.', 'Verified visits per hour, today vs. yesterday. Current hour: 35.') })
    }</div>
  </div>`;

  const stats = `<div class="mt-(--space-admin-gap) grid grid-cols-3 gap-(--space-admin-gap)">
    ${statCard({ name: t('Vizite verificate azi', 'Verified visits today'), value: nodata ? DASH : '386', trendBadge: nodata ? '' : trend('+8%'), foot: nodata ? t('încă nicio vizită', 'no visits yet') : t('cu 29 peste ieri la aceeași oră', '29 more than yesterday at this hour') })}
    ${statCard({ name: t('Vizitatori unici', 'Unique visitors'), value: nodata ? DASH : '342', trendBadge: nodata ? '' : trend('+6%'), foot: nodata ? t('încă niciun vizitator', 'no visitors yet') : t('44 au venit de două ori', '44 came twice') })}
    ${statCard({ name: t('Timp mediu petrecut', 'Average time spent'), value: nodata ? DASH : '6:40', unit: nodata ? '' : 'min', trendBadge: nodata ? '' : trend('−0:35', false), foot: nodata ? t('apare după prima vizită', 'appears after the first visit') : t('ieri la aceeași oră: 7:15', 'yesterday at this hour: 7:15') })}
  </div>`;

  const right = `${state === 'lost' ? statusBadge('bg-destructive', t('Fără rețea', 'Offline')) : state === 'stale' ? statusBadge('bg-warning', t('Actualizat la 21:04', 'Updated at 21:04')) : brandBadge('Live')}${btn(`${ic('plus')} ${t('Ofertă nouă', 'New offer')}`, { s: 'sm' })}`;

  return adminShell({
    active: 'a1', crumb: 'Live', right,
    title: t('Terenul de padel BT', 'BT padel court'),
    context: t('Promenadă · joi, 24 iunie · deschis până la 22:00', 'Promenade · Thursday, 24 June · open until 22:00'),
    main: `${state === 'lost' ? alertBox('wifi-off', t('Rețea pierdută', 'Connection lost'), t('Cifrele sunt cele de la 21:04. Se actualizează singure când revine rețeaua.', 'These are the figures from 21:04. They update on their own once the connection is back.'), { destructive: true, cls: 'mb-(--space-admin-gap)' }) : ''}
    <div class="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-(--space-admin-gap)">${liveCard}${chartCard}</div>${stats}`,
  });
};

/* ---------------- A2 · Ofertă nouă ---------------- */
RENDER.a2 = (state) => {
  const TG = 'inline-flex h-9 w-auto min-w-0 shrink-0 items-center justify-center gap-2 rounded-none border border-l-0 border-input bg-transparent px-3 text-sm font-medium whitespace-nowrap shadow-none transition-[color,box-shadow] outline-none first:rounded-l-md first:border-l last:rounded-r-md hover:bg-accent hover:text-accent-foreground focus:z-10 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground';
  const toggle = (label, options, chosen, disabled = false) => `<div role="radiogroup" aria-label="${label}" data-slot="toggle-group" class="flex w-fit items-center rounded-md">${options.map((o, i) => `<button type="button" role="radio" data-state="${i === chosen ? 'on' : 'off'}" aria-checked="${i === chosen}" ${disabled ? 'disabled' : ''} class="${TG}">${o}</button>`).join('')}</div>`;
  // Mai multe alegeri deodată (vârstă): aceleași clase, aria-pressed în loc de radio.
  const multi = (label, options, chosen, disabled = false) => `<div role="group" aria-label="${label}" data-slot="toggle-group" class="flex w-fit items-center rounded-md">${options.map((o, i) => `<button type="button" data-state="${chosen.includes(i) ? 'on' : 'off'}" aria-pressed="${chosen.includes(i)}" ${disabled ? 'disabled' : ''} class="${TG}">${o}</button>`).join('')}</div>`;
  const field = (id, label, value, { help = '', error = '', disabled = false } = {}) => `<div class="grid gap-2"><label data-slot="label" for="${id}" class="${LABEL}">${label}</label><input data-slot="input" id="${id}" type="text" value="${value}" ${error ? 'aria-invalid="true"' : ''} ${disabled ? 'disabled' : ''} class="${INPUT}">${error ? `<p class="text-sm text-destructive">${error}</p>` : help ? `<p class="text-sm text-muted-foreground">${help}</p>` : ''}</div>`;

  const generic = state === 'generic';
  const minimum = state === 'minimum';
  const sent = state === 'sent';
  const locked = sent || state === 'confirm';
  const blocked = minimum || state === 'limit' || state === 'budget';
  const publicIdx = generic ? 3 : minimum ? 1 : 0;
  const reach = generic ? 2340 : 96;
  const left = state === 'limit' ? 0 : sent ? 2 : 3;
  const who = [t('cei din zona terenului, 18–34 de ani', 'people in the court’s zone, aged 18–34'), t('cei din zona vecină', 'people in the next zone'), t('cei care au trecut pe la teren și n-au convertit', 'people who passed by and didn’t convert'), t('toți cei din festival, ca ofertă generică', 'everyone at the festival, as a generic offer')][publicIdx];

  const reachRow = `<div class="flex items-center justify-between rounded-lg border bg-sunken px-4 py-3"><div><p class="admin-label">${t('O primesc acum', 'Reaches now')}</p><p class="admin-caption text-muted-foreground">${who}</p></div>${
    minimum
      ? `<p class="admin-body text-muted-foreground">${t('prea puțini oameni ca să afișăm cifra', 'too few people to show the figure')}</p>`
      : `<p class="flex items-baseline gap-2"><span class="admin-kpi rounded-sm bg-brand px-2 text-brand-foreground tabular-nums">${num(reach)}</span><span class="admin-body text-muted-foreground">${t('de oameni', 'people')}</span></p>`
  }</div>`;

  let footer;
  if (state === 'confirm') {
    footer = `<div data-slot="card-footer" class="px-6"><div role="group" aria-label="${t('Confirmare', 'Confirmation')}" class="flex w-full items-center justify-between gap-4 rounded-lg border bg-sunken px-4 py-3"><div><p class="admin-label">${t('Trimiți oferta la 96 de oameni?', 'Send the offer to 96 people?')}</p><p class="admin-caption text-muted-foreground">${t('Costă cel mult 4.800 de stele și folosește o notificare din cele 3 rămase azi.', 'It costs at most 4,800 stars and uses one of your 3 remaining notifications today.')}</p></div><div class="flex shrink-0 gap-2">${btn(t('Înapoi', 'Back'), { v: 'outline' })}${btn(`${t('Trimite acum', 'Send now')} ${ic('send')}`)}</div></div></div>`;
  } else if (sent) {
    footer = `<div data-slot="card-footer" class="flex items-center justify-end gap-2 px-6">${btn(t('Ofertă nouă', 'New offer'), { v: 'outline' })}${btn(`${t('Vezi rezultatul', 'See the result')} ${ic('arrow-right')}`)}</div>`;
  } else {
    footer = `<div data-slot="card-footer" class="flex items-center justify-end gap-2 px-6">${btn(t('Renunță', 'Cancel'), { v: 'outline' })}${btn(`${t('Trimite oferta', 'Send offer')} ${ic('send')}`, { attrs: blocked ? 'disabled' : '' })}</div>`;
  }

  const form = `<div data-slot="card" class="${CARD} gap-6">
    ${cardHeader(t('Ofertă nouă', 'New offer'), t('Pleacă direct pe telefoanele oamenilor, în aplicația festivalului.', 'Goes straight to people’s phones, in the festival app.'))}
    <div data-slot="card-content" class="grid gap-5 px-6">
      ${sent ? alertBox('circle-check', t('Oferta a plecat', 'The offer is out'), t('96 de oameni o primesc acum. Vizitele apar în Rezultate.', '96 people are getting it now. Visits show up in Results.')) : ''}
      ${state === 'limit' ? alertBox('bell-off', t('Limită de notificări atinsă', 'Notification limit reached'), t('Ai trimis toate cele 5 notificări de azi. Poți trimite din nou mâine.', 'You’ve sent all 5 notifications for today. You can send again tomorrow.'), { destructive: true }) : ''}
      <div class="grid gap-2"><p data-slot="label" class="${LABEL}">${t('Public', 'Audience')}</p>${toggle(t('Public', 'Audience'), [t('Zona mea', 'My zone'), t('Zona vecină', 'Next zone'), t('Retargetare', 'Retargeting'), t('Toată lumea', 'Everyone')], publicIdx, locked)}${minimum ? `<p class="text-sm text-destructive">${t('Publicul e sub pragul minim. Alege un public mai mare.', 'This audience is below the minimum. Pick a larger one.')}</p>` : generic ? `<p class="text-sm text-muted-foreground">${t('Toată lumea primește o ofertă generică, fără zonă.', 'Everyone gets a generic offer, with no zone.')}</p>` : ''}</div>
      <div class="grid gap-4 rounded-lg border px-4 py-4">
        <div><p class="admin-label">${t('Demografic', 'Demographics')}</p><p class="admin-caption text-muted-foreground">${t('Restrângi publicul după sex și vârstă. Sub 16 ani nu intră.', 'Narrow the audience by sex and age. Under-16s are not included.')}</p></div>
        <div class="grid gap-2"><p data-slot="label" class="${LABEL}">${t('Sex', 'Sex')}</p>${toggle(t('Sex', 'Sex'), [t('Toți', 'All'), t('Femei', 'Women'), t('Bărbați', 'Men')], 0, locked)}</div>
        <div class="grid gap-2"><p data-slot="label" class="${LABEL}">${t('Vârstă', 'Age')}</p>${multi(t('Vârstă', 'Age'), ['16–17', '18–24', '25–34', '35–44', '45+'], generic ? [0, 1, 2, 3, 4] : [1, 2], locked)}</div>
      </div>
      ${field('of-text', t('Text scurt', 'Short text'), OFFER(), { help: t('Cel mult 40 de caractere. Apare în notificare.', '40 characters at most. Shown in the notification.'), disabled: locked })}
      <div class="grid grid-cols-2 gap-4">
        ${field('of-stele', t('Stele', 'Stars'), generic ? DASH : '50', { disabled: generic || locked, help: generic ? t('Oferta generică nu dă stele: vizita nu poate fi verificată.', 'A generic offer gives no stars: the visit can’t be verified.') : t('Între 10 și 200, pentru o vizită verificată.', 'Between 10 and 200, for one verified visit.'), error: state === 'budget' ? t('Buget insuficient: oferta costă cel mult 4.800 de stele, iar în buget mai sunt 2.100.', 'Not enough budget: the offer costs at most 4,800 stars and 2,100 are left.') : '' })}
        ${field('of-min', t('Minute de vizită', 'Visit minutes'), generic ? DASH : '20', { disabled: generic || locked, help: generic ? '' : t('Cât stă omul la stand ca vizita să se confirme.', 'How long someone stays for the visit to confirm.') })}
      </div>
      <div class="grid gap-2"><p data-slot="label" class="${LABEL}">${t('Durată', 'Duration')}</p>${toggle(t('Durată', 'Duration'), [t('30 min', '30 min'), t('1 oră', '1 hour'), t('Până la închidere', 'Until closing')], 1, locked)}</div>
      ${reachRow}
    </div>
    ${footer}
  </div>`;

  const bar = (label, value, of) => `<div class="grid grid-cols-[72px_1fr_32px] items-center gap-3"><span class="admin-caption text-muted-foreground">${label}</span><span class="h-2 rounded-full bg-muted"><span class="block h-full rounded-full bg-primary" style="width:${Math.round((value / of) * 100)}%"></span></span><span class="admin-caption text-right tabular-nums">${value}</span></div>`;
  const breakdown = generic || minimum ? '' : `<div data-slot="card" class="${CARD} gap-4">
    ${cardHeader(t('Publicul ales', 'Selected audience'), t('96 din cei 128 din zonă', '96 of the 128 in the zone'))}
    <div data-slot="card-content" class="grid gap-2 px-6">${bar(t('Femei', 'Women'), 52, 96)}${bar(t('Bărbați', 'Men'), 44, 96)}<div class="my-1 border-t"></div>${bar('18–24', 58, 96)}${bar('25–34', 38, 96)}</div>
  </div>`;
  const side = `<div class="grid content-start gap-(--space-admin-gap)">
    ${breakdown}
    ${statCard({ name: t('O primesc', 'Recipients'), value: minimum ? DASH : num(reach), foot: minimum ? t('sub pragul minim', 'below the minimum') : who })}
    ${statCard({ name: t('Cost maxim', 'Maximum cost'), value: generic || minimum ? DASH : num(4800), unit: generic || minimum ? '' : t('stele', 'stars'), foot: generic ? t('oferta generică nu costă stele', 'a generic offer costs no stars') : minimum ? t('se calculează când publicul trece de prag', 'calculated once the audience is large enough') : t('96 × 50, dacă vin toți', '96 × 50, if everyone comes') })}
    ${statCard({ name: t('Notificări rămase azi', 'Notifications left today'), value: String(left), foot: t('din 5, limita organizatorului', 'of 5, the organiser’s limit') })}
  </div>`;

  return adminShell({
    active: 'a2', crumb: t('Ofertă nouă', 'New offer'),
    right: state === 'sent' ? statusBadge('bg-success', t('Trimisă la 20:42', 'Sent at 20:42')) : '',
    title: t('Ofertă nouă', 'New offer'),
    context: t('Terenul de padel BT · Promenadă · 128 de oameni în zonă acum', 'BT padel court · Promenade · 128 people in the zone now'),
    main: `<div class="grid grid-cols-[minmax(0,600px)_minmax(0,320px)] gap-(--space-admin-gap)">${form}${side}</div>`,
  });
};

/* ---------------- A3 · Rezultatul ofertei ---------------- */
RENDER.a3 = (state) => {
  const D = {
    fresh: { came: 0, bought: 0, budget: 4800, status: statusBadge('bg-success', t('Abia trimisă', 'Just sent')), until: t('trimisă acum 1 min', 'sent 1 min ago'), chart: [0, null, null, null, null, null, null, null], hl: 0 },
    running: { came: 31, bought: 9, budget: 4800, status: statusBadge('bg-success', t('În curs', 'Running')), until: t('până la 21:05 · mai ține 37 min', 'as of 21:05 · 37 min left'), chart: [0, 2, 6, 9, 7, 7, null, null], hl: 5 },
    ended: { came: 44, bought: 14, budget: 4800, status: statusBadge('bg-muted-foreground', t('Încheiată', 'Ended')), until: t('încheiată la 21:42', 'ended at 21:42'), chart: [0, 2, 6, 9, 7, 7, 7, 6], hl: -1 },
    stopped: { came: 40, bought: 11, budget: 2000, status: statusBadge('bg-warning', t('Oprită la buget', 'Stopped at budget')), until: t('oprită la 21:10', 'stopped at 21:10'), chart: [0, 3, 8, 11, 9, 9, null, null], hl: -1 },
  }[state];
  const got = 96;
  const spent = D.came * 50;
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  const sub = (a, b, of) => (a ? `${ic('corner-down-right', 'size-3')}${pct(a, b)}% ${of}` : t('încă nimeni', 'no one yet'));

  const funnel = `<div data-slot="card" class="${CARD} gap-6">
    ${cardHeader(t('De la ofertă la conversie', 'From offer to conversion'), D.until, D.status)}
    <div data-slot="card-content" class="grid gap-5 px-6">
      ${funnelRow({ name: t('Primită', 'Received'), def: t('au primit notificarea', 'got the notification'), width: 100, value: num(got), pct: t('toți', 'all') })}
      ${funnelRow({ name: t('Au venit', 'Came'), def: t('vizite verificate, minimum 20 de minute', 'verified visits, 20 minutes minimum'), width: pct(D.came, got), value: D.came, pct: sub(D.came, got, t('din primite', 'of received')) })}
      ${funnelRow({ name: t('Conversii', 'Conversions'), def: t('plată cu brățara, legată de vizită', 'wristband payment, tied to the visit'), width: pct(D.bought, got), value: D.bought, pct: sub(D.bought, D.came, t('din vizite', 'of visits')), last: true, extra: secondaryBadge(t('Simulat în demo', 'Simulated in demo')) })}
      ${state === 'fresh' ? `<p class="admin-caption text-muted-foreground">${t('Zerourile sunt normale: prima vizită se poate confirma după 20 de minute, cât cere oferta.', 'Zeros are expected: the first visit can confirm after 20 minutes, as the offer requires.')}</p>` : ''}
    </div>
  </div>`;

  const budget = `<div data-slot="card" class="${CARD} gap-4">
    <div data-slot="card-header" class="${CARD_HEADER}">
      <div data-slot="card-description" class="text-sm text-muted-foreground">${t('Stele cheltuite din buget', 'Stars spent from budget')}</div>
      <div data-slot="card-title" class="admin-kpi tabular-nums">${num(spent)}<span class="admin-label ml-1 text-muted-foreground">${t('din', 'of')} ${num(D.budget)}</span></div>
    </div>
    <div data-slot="card-content" class="px-6"><div data-slot="progress" role="progressbar" aria-valuenow="${pct(spent, D.budget)}" aria-valuemin="0" aria-valuemax="100" aria-label="${t('Buget cheltuit', 'Budget spent')}" class="relative h-2 w-full overflow-hidden rounded-full bg-primary/20"><div class="h-full bg-primary" style="width:${pct(spent, D.budget)}%"></div></div></div>
    <div data-slot="card-footer" class="flex items-center px-6"><p class="admin-caption text-muted-foreground">${state === 'stopped' ? t('bugetul s-a terminat; oferta s-a oprit singură', 'the budget ran out; the offer stopped on its own') : t(`${D.came} vizite × 50 de stele · ${pct(spent, D.budget)}% din buget`, `${D.came} visits × 50 stars · ${pct(spent, D.budget)}% of budget`)}</p></div>
  </div>`;

  const chart = `<div data-slot="card" class="${CARD} gap-4">
    ${cardHeader(t('Vizite verificate', 'Verified visits'), t('Din 5 în 5 minute, de la trimitere', 'Every 5 minutes since sending'))}
    <div data-slot="card-content" class="grid gap-3 px-6">${legend(D.hl >= 0 && state !== 'fresh' ? [['bar', t('Vizite', 'Visits')], ['hl', t('Acum', 'Now')]] : [['bar', t('Vizite', 'Visits')]])}${barChart({ values: D.chart, labels: ['20:45', '', '20:55', '', '21:05', '', '21:15', ''], highlight: state === 'fresh' ? -1 : D.hl, max: 12, aria: t('Vizite verificate din 5 în 5 minute, de la trimiterea ofertei.', 'Verified visits every 5 minutes since the offer was sent.') })}</div>
  </div>`;

  const TH = 'h-10 px-2 text-left align-middle font-medium whitespace-nowrap text-foreground';
  const TD = 'p-2 align-middle whitespace-nowrap';
  const rows = [
    ['OF-2041', OFFER(), '20:42', got, D.came, D.bought, D.status],
    ['OF-2038', t('Lecție de padel', 'Padel lesson'), '18:15', 386, 97, 31, statusBadge('bg-muted-foreground', t('Încheiată', 'Ended'))],
    ['OF-2031', t('Turneu de seară', 'Evening tournament'), '16:30', 94, 12, 3, statusBadge('bg-muted-foreground', t('Încheiată', 'Ended'))],
  ];
  const table = `<div data-slot="card" class="${CARD} gap-4">
    ${cardHeader(t('Ofertele de azi', 'Today’s offers'), t('Oferta aceasta și cele dinainte, pentru comparație.', 'This offer and the earlier ones, for comparison.'))}
    <div data-slot="card-content" class="px-6"><div class="relative w-full overflow-x-auto"><table data-slot="table" class="w-full caption-bottom text-sm"><thead class="[&_tr]:border-b"><tr class="border-b">
      <th class="${TH}">${t('Ofertă', 'Offer')}</th><th class="${TH} text-right">${t('Trimisă', 'Sent')}</th><th class="${TH} text-right">${t('Primită', 'Received')}</th><th class="${TH} text-right">${t('Au venit', 'Came')}</th><th class="${TH} text-right">${t('Conversii', 'Conversions')}</th><th class="${TH}">${t('Stare', 'Status')}</th></tr></thead>
      <tbody class="[&_tr:last-child]:border-0">${rows.map((r) => `<tr class="border-b transition-colors hover:bg-muted/50"><td class="${TD}"><span class="font-medium">${r[1]}</span></td><td class="${TD} text-right tabular-nums">${r[2]}</td><td class="${TD} text-right tabular-nums">${num(r[3])}</td><td class="${TD} text-right tabular-nums">${r[4]}</td><td class="${TD} text-right tabular-nums">${r[5]}</td><td class="${TD}">${r[6]}</td></tr>`).join('')}</tbody></table></div></div>
    <div data-slot="card-footer" class="flex items-center px-6"><p class="admin-caption text-muted-foreground">${t('3 oferte · conversiile sunt simulate în demo', '3 offers · conversions are simulated in the demo')}</p></div>
  </div>`;

  return adminShell({
    active: 'a3', crumb: t('Rezultate', 'Results'), right: D.status,
    title: OFFER(),
    context: t('OF-2041 · trimisă azi la 20:42 · zona mea, 18–34 de ani · 50 de stele pentru 20 de minute', 'OF-2041 · sent today at 20:42 · my zone, aged 18–34 · 50 stars for 20 minutes'),
    main: `${state === 'stopped' ? alertBox('circle-pause', t('Oferta s-a oprit la buget', 'The offer stopped at its budget'), t('Bugetul de 2.000 de stele s-a terminat la 21:10. Cine a ajuns mai târziu nu a mai primit stele.', 'The 2,000-star budget ran out at 21:10. Anyone arriving later got no stars.'), { cls: 'mb-(--space-admin-gap)' }) : ''}
    <div class="grid grid-cols-[minmax(0,1fr)_288px] items-start gap-(--space-admin-gap)"><div class="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-(--space-admin-gap)">${funnel}${table}</div><div class="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-(--space-admin-gap)">${budget}${chart}</div></div>`,
  });
};
