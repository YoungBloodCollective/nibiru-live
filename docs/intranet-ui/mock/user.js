// Ecranele user (U1–U6): telefon, temă întunecată.
// Conținut: handoff/brief/ui-brief-ecrane.md, cu schimbările cerute în comentariile din 12 dec.
window.RENDER = window.RENDER || {};

const gap = (h) => `<div class="h-[${h}px]"></div>`;
const CREW = () => t('Astronauții', 'The Astronauts');
const COURT = () => t('Terenul de padel BT', 'BT padel court');
const MATCH = () => t('Meci de padel', 'Padel match');

/* ---------------- U1 · Intrare și acord ---------------- */
RENDER.u1 = (state) => {
  const benefit = (icon, text) => `<li class="flex items-center gap-3">${ic(icon, 'size-5 shrink-0 text-primary')}<span class="user-body-sm">${text}</span></li>`;
  const lost = (ok, text) => `<li class="flex items-center gap-3">${ic(ok ? 'check' : 'x', `size-5 shrink-0 ${ok ? 'text-foreground' : 'text-muted-foreground'}`)}<span class="user-body-sm ${ok ? '' : 'text-muted-foreground'}">${text}</span></li>`;
  const art = `<div class="px-(--space-gutter)">${helmets()}</div>`;
  const privacy = t('Gașca vede doar zona în care ești, nu locul exact.', 'Your crew sees only your zone, not your exact spot.');

  if (state === 'refused') {
    return phone(`${closeBtn()}${gap(79)}
    <div class="px-(--space-gutter) text-center">
      <h1 class="user-hero uppercase">${t('Fără<br>locație', 'Without<br>location')}</h1>
      <p class="user-body mx-auto mt-[10.5px] max-w-[320px] text-muted-foreground">${t('Rămâi în festival, dar cu mai puțin. Te poți răzgândi oricând.', 'You’re still in, with less. You can change your mind anytime.')}</p>
    </div>${gap(27)}
    <ul class="flex flex-col gap-3 px-(--space-gutter)">
      ${lost(true, t('Primești oferte generice', 'You get generic offers'))}
      ${lost(false, t('Nu vezi gașca pe zone', 'You don’t see your crew by zone'))}
      ${lost(false, t('Nu primești stele la standuri', 'You don’t get stars at booths'))}
    </ul>${gap(27)}
    <div class="px-(--space-gutter)">${pageButton(t('Pornește locația', 'Turn on location'), { arrow: false })}
      <p class="user-body-sm mt-[14px] text-center text-muted-foreground">${privacy}</p>
    </div>`, { top: 'pt-[70.5px]' });
  }

  const accepted = state === 'accepted' || state === 'queued';
  return phone(`${closeBtn()}${gap(8)}${art}${gap(18)}
  <div class="px-(--space-gutter) text-center">
    <h1 class="user-hero uppercase">${accepted ? t('Ești<br>în joc', 'You’re<br>in') : t('Gașca ta,<br>pe zone', 'Your crew,<br>by zone')}</h1>
    <p class="user-body mx-auto mt-[10.5px] max-w-[320px] text-muted-foreground">${accepted ? t('Locația e pornită. Hai să-ți faci gașca.', 'Location is on. Let’s set up your crew.') : t('Găsește-ți prietenii în festival și scrie-le, chiar și fără internet.', 'Find your friends at the festival and message them, even without internet.')}</p>
  </div>${gap(24)}
  ${state === 'offline' ? netAlert('offline', t('Poți porni locația și acum. Acordul rămâne pe telefon până revii.', 'You can still turn on location. Your consent stays on the phone until you’re back.')) + gap(16) : ''}
  ${state === 'queued' ? netAlert('queued', t('Acordul tău pleacă atunci când revii în rețea.', 'Your consent is sent once you’re back online.')) + gap(16) : ''}
  <ul class="flex flex-col gap-3 px-(--space-gutter)">
    ${benefit('users', t('Vezi în ce zonă e fiecare din gașcă', 'See which zone each friend is in'))}
    ${benefit('message-circle', t('Chat care merge și fără internet', 'Chat that works without internet'))}
    ${benefit('star', t('Stele când stai la standuri', 'Stars when you spend time at booths'))}
  </ul>${gap(24)}
  <div class="px-(--space-gutter)">
    ${accepted ? pageButton(t('Fă-ți gașca', 'Set up your crew')) : pageButton(t('Pornește locația', 'Turn on location'), { arrow: false })}
    <p class="user-body-sm mt-[14px] text-center text-muted-foreground">${privacy}</p>
    ${accepted ? '' : pageLink(t('Nu acum', 'Not now'))}
  </div>`, { top: 'pt-[70.5px]' });
};

/* ---------------- U2 · Fă-ți gașca ---------------- */
// Două căi: intri într-o gașcă (nume sau poză cu codul ei) sau faci una nouă (butonul principal).
RENDER.u2 = (state) => {
  const created = state === 'created' || state === 'members' || state === 'wrong' || state === 'offline' || state === 'queued';

  if (created) {
    const wrong = state === 'wrong' ? `<div class="grid gap-2">
        <label for="cod" class="${LABEL}">${t('Codul de pe biletul prietenului', 'The code on your friend’s ticket')}</label>
        <input id="cod" data-slot="input" type="text" value="NB-4471-K" aria-invalid="true" aria-describedby="cod-err" class="${INPUT} dark:border-border-strong">
        <p id="cod-err" class="text-sm text-destructive">${t('Cod greșit. Verifică-l și scrie-l din nou.', 'Wrong code. Check it and type it again.')}</p>
      </div>` : '';
    // Pagina găștii: cine e în ea. „Doar tu” e starea goală; „cu oameni” arată prin ce trece fiecare om.
    const full = state === 'members';
    const person = (av, name, meta, badge = '') => `<li class="flex items-center gap-3 border-t border-border py-[10px] first:border-t-0">${av}<div class="min-w-0 flex-1"><p class="user-btn truncate">${name}</p><p class="user-meta text-muted-foreground">${meta}</p></div>${badge}</li>`;
    const me = person(avatar('AP', 'size-10'), t('Tu', 'You'), t('ai făcut gașca', 'you started the crew'));
    const others = person(personAvatar('MA', 'size-10'), 'Mara', t('în gașcă de azi, 19:40', 'in the crew since today, 19:40'))
      + person(personAvatar('VL', 'size-10'), 'Vlad', t('a intrat acum 1 min, cu codul găștii', 'joined 1 min ago, with the crew code'), statusBadge('bg-success', t('Nou', 'New')))
      + person(personAvatar('IO', 'size-10'), 'Ioana', t('adăugată după bilet; n-a deschis încă aplicația', 'added by ticket; hasn’t opened the app yet'), statusBadge('bg-warning', t('În așteptare', 'Pending')));
    const people = `<div class="px-(--space-gutter-feed)"><h2 class="user-section-sm">${t('Oameni în <span class="text-primary">gașcă</span>', 'People in the <span class="text-primary">crew</span>')} (${full ? 4 : 1})</h2><ul class="mt-2 rounded-xl border border-border bg-card px-[14px]">${me}${full ? others : ''}</ul>${full ? '' : `<p class="user-body-sm mt-[10px] text-muted-foreground">${t('Încă nu a intrat nimeni. Arată codul de mai sus prietenilor sau adaugă-i după bilet.', 'No one has joined yet. Show friends the code above or add them by ticket.')}</p>`}</div>`;
    const codeRow = `<div class="px-(--space-gutter-feed)"><div class="flex items-center gap-3 rounded-xl border border-border bg-card px-[14px] py-3"><span class="flex size-[35px] shrink-0 items-center justify-center rounded-sm border border-border bg-muted">${ic('qr-code', 'size-5')}</span><div class="min-w-0 flex-1"><p class="user-btn">${t('Codul găștii', 'Crew code')}</p><p class="user-meta text-muted-foreground">${t('Cine îl fotografiază intră direct.', 'Anyone who photographs it joins directly.')}</p></div>${btn(t('Arată', 'Show'), { v: 'outline', s: 'pill', cls: 'dark:border-border-strong', attrs: 'data-go="created"' })}</div></div>`;
    return phone(`${detailHeader(CREW())}${gap(14)}
    <p class="user-body-sm px-(--space-gutter) text-muted-foreground">${full ? t('Sunteți 4 din 12. Mai poți adăuga 8 oameni.', 'You’re 4 of 12. You can add 8 more people.') : t('Gașca e făcută. Arată codul prietenilor sau adaugă-i tu. Sunteți 1 din 12.', 'Your crew is set up. Show friends the code or add them yourself. You’re 1 of 12.')}</p>${gap(16)}
    ${full ? people + gap(14) + codeRow + gap(24) : ''}
    ${state === 'offline' ? netAlert('offline', t('Codul găștii se vede și acum. Membrii noi apar când revii.', 'The crew code still shows. New members appear when you’re back.')) + gap(16) : ''}
    ${state === 'queued' ? netAlert('queued', t(`Gașca „${CREW()}” se creează atunci când revii în rețea.`, `“${CREW()}” is created once you’re back online.`)) + gap(16) : ''}
    ${full ? '' : `<div class="px-(--space-gutter-feed)"><div class="flex flex-col items-center rounded-xl border border-border bg-card p-[14px] text-center">
      ${qrMock()}
      <p class="user-card-title mt-3">${CREW()}</p>
      <p class="user-meta text-muted-foreground">${t('Codul găștii. Cine îl fotografiază intră direct.', 'The crew code. Anyone who photographs it joins directly.')}</p>
      ${btn(`${ic('share-2', 'size-4')} ${t('Trimite codul', 'Share the code')}`, { v: 'outline', s: 'pill', cls: 'mt-3 dark:border-border-strong' })}
    </div></div>${gap(24)}${people}${gap(24)}`}
    <div class="px-(--space-gutter-feed)"><h2 class="user-section-sm">${t('Adaugă <span class="text-primary">membri</span>', 'Add <span class="text-primary">members</span>')}</h2></div>${gap(10)}
    <div class="flex flex-col gap-[10.5px] px-(--space-gutter)">
      ${fieldCard('ticket', t('Cod de bilet', 'Ticket code'), t('Scrie codul prietenului', 'Type your friend’s code'))}
      ${wrong}
      ${fieldCard('camera', t('Poză cu biletul', 'Photo of the ticket'), t('Fotografiază biletul lui', 'Photograph their ticket'))}
    </div>${gap(14.5)}
    <div class="px-(--space-gutter)">${pageButton(t('Vezi gașca pe zone', 'See crew by zone'))}</div>`, { tab: 'crew' });
  }

  const naming = state === 'name';
  // Acțiunea principală stă jos, deasupra barei.
  const cta = `<div class="absolute inset-x-0 bottom-(--size-tabbar) bg-background px-(--space-gutter) pt-3 pb-4">${pageButton(t('Intră în gașcă', 'Join crew'), { arrow: false })}</div>`;
  // Gașca nouă e un buton mic, în colțul din dreapta sus; deschide popup-ul cu numele.
  const newBtn = btn(`${ic('plus', 'size-4')} ${t('Nouă', 'New')}`, { v: 'outline', s: 'pill', cls: 'dark:border-border-strong', attrs: `data-go="name" aria-label="${t('Gașcă nouă', 'New crew')}"` });
  const bottom = cta + (!naming ? '' : sheet(`
    <h2 class="user-card-title-lg">${t('Cum se numește gașca?', 'What’s your crew called?')}</h2>
    <p class="user-body-sm mt-[7px] text-muted-foreground">${t('Prietenii o găsesc după nume sau după codul ei.', 'Friends find it by name or by its code.')}</p>
    <div class="mt-4 grid gap-2"><label for="nume-nou" class="${LABEL}">${t('Numele găștii', 'Crew name')}</label><input id="nume-nou" data-slot="input" type="text" value="${CREW()}" class="${INPUT} dark:border-border-strong"></div>
    <div class="mt-[14.5px]">${pageButton(t('Creează gașca', 'Create crew'), { arrow: false, attrs: 'data-go="created"' })}</div>`));

  return phone(`${detailHeader(t('Gașca ta', 'Crew'), newBtn)}${gap(14)}
  <p class="user-body-sm px-(--space-gutter) text-muted-foreground">${t('Intri în gașca prietenilor tăi. Dacă nu au una, faci tu una nouă, din butonul de sus. O gașcă are între 2 și 12 oameni.', 'Join your friends’ crew. If they don’t have one, start a new one from the button above. A crew has 2 to 12 people.')}</p>${gap(28)}
  <div class="px-(--space-gutter-feed)"><h2 class="user-section-lg">${t('Intră în <span class="text-primary">gașcă</span>', 'Join a <span class="text-primary">crew</span>')}</h2></div>${gap(12)}
  <div class="grid gap-2 px-(--space-gutter)">
    <label for="nume" class="${LABEL}">${t('Numele găștii', 'Crew name')}</label>
    <div class="flex items-center gap-2"><input id="nume" data-slot="input" type="text" placeholder="${t('de exemplu Astronauții', 'for example The Astronauts')}" class="${INPUT} dark:border-border-strong">${btn(ic('camera', 'size-[18px]'), { v: 'outline', s: 'icon-sm', cls: 'size-9! dark:border-border-strong', attrs: `aria-label="${t('Fotografiază codul găștii', 'Photograph the crew code')}"` })}</div>
    <p class="text-sm text-muted-foreground">${t('Scrie numele sau fotografiază codul găștii.', 'Type the name or photograph the crew code.')}</p>
  </div>${gap(90)}`, { tab: 'crew', bottom });
};

/* ---------------- U3 · Gașca pe zone ---------------- */
RENDER.u3 = (state) => {
  const ago = (m) => t(`acum ${m} min`, `${m} min ago`);
  const friend = (initials, meta, icon = '') => `<li class="border-t border-border first:border-t-0"><button type="button" aria-label="${t('Scrie-i lui', 'Message')} ${PEOPLE[initials][0]}" class="flex w-full items-center gap-3 py-[10px] text-left ${FOCUS}">${personAvatar(initials, 'size-10')}<span class="min-w-0 flex-1"><span class="user-btn block truncate">${PEOPLE[initials][0]}</span><span class="user-meta flex items-center gap-1 text-muted-foreground">${icon}${meta}</span></span>${ic('message-circle', 'size-[18px] shrink-0 text-muted-foreground')}</button></li>`;
  const zone = (name, n, rows) => `<section class="rounded-xl border border-border bg-card px-[14px] pt-[12px] pb-[4px]"><h2 class="user-section-sm">${name === null ? t('Fără zonă', 'No zone') : `<span class="text-primary">${name}</span>`} (${n})</h2><ul class="mt-1">${rows}</ul></section>`;

  const header = `<header class="flex items-center gap-[10.5px] px-(--space-gutter)"><h1 class="user-page-title flex-1">${t('Gașca', 'Crew')}</h1>${iconBtn('user-plus', t('Adaugă un prieten', 'Add a friend'))}${iconBtn('message-circle', t('Chat', 'Chat'))}</header>`;
  const controls = `<div class="flex items-center justify-between px-(--space-gutter)">${segmented(t('Vedere', 'View'), [t('Listă', 'List'), t('Hartă', 'Map')], state === 'map' ? 1 : 0)}<p class="user-meta text-muted-foreground">${state === 'empty' ? '' : `${CREW()} · 5`}</p></div>`;
  const hidden = state === 'incognito';
  const incognito = `<div class="px-(--space-gutter-feed)"><div class="rounded-xl border border-border bg-card px-[14px]">${settingRow(
    `<label for="incognito">${t('Mod incognito', 'Incognito mode')}</label>`,
    hidden ? t('Gașca nu te vede pe zone.', 'Your crew can’t see your zone.') : state === 'queued' ? t('Pornește când revii în rețea.', 'Turns on when you’re back online.') : t('Acum ești vizibil pentru gașca ta.', 'Right now your crew can see you.'),
    switchEl('incognito', hidden || state === 'queued', t('Mod incognito', 'Incognito mode'))
  )}</div></div>`;

  if (state === 'empty') {
    return phone(`${header}${gap(22)}
    ${banner(t('Nu ai pe nimeni în gașcă. Adaugă un prieten ca să-l vezi pe zone.', 'No one in your crew. Add a friend to see them by zone.'), t('Adaugă', 'Add'))}${gap(22)}
    ${controls}${gap(28)}
    <div class="px-(--space-gutter-feed)"><h2 class="user-section-lg">${t('<span class="text-primary">Gașcă</span> goală', '<span class="text-primary">Empty</span> crew')}</h2><p class="user-body-sm mt-[7px] text-muted-foreground">${t('Aici apar prietenii tăi, grupați pe zone: Arenă, Berărie, Promenadă, The Fool.', 'Your friends show up here, grouped by zone: Arena, Beer Garden, Promenade, The Fool.')}</p></div>`, { tab: 'crew' });
  }

  if (state === 'map') {
    const pin = (name, n) => tag(`${name} · ${n}`, ic('map-pin'));
    return phone(`${header}${gap(22)}${controls}${gap(16)}
    <div class="border-y border-border">${venueMap({ pins: [
      { at: 'arena', html: pin(t('Arenă', 'Arena'), 2) }, { at: 'beer', html: pin(t('Berărie', 'Beer Garden'), 1) },
      { at: 'promenade', html: pin(t('Promenadă', 'Promenade'), 1) }, { at: 'fool', html: pin('The Fool', 1) },
    ] })}</div>${gap(16)}
    <p class="user-body-sm px-(--space-gutter) text-muted-foreground">${t('Pe hartă se vede zona fiecăruia, niciodată punctul exact.', 'The map shows each friend’s zone, never their exact spot.')}</p>${gap(18)}
    ${incognito}`, { tab: 'crew' });
  }

  const ana = state === 'friendaway' ? friend('AN', t('acum 60+ min · în afara rețelei', '60+ min ago · offline'), ic('wifi-off', 'size-3.5')) : friend('AN', ago(31));
  return phone(`${header}${gap(22)}
  ${state === 'offline' ? netAlert('offline', t('Gașca te vede în Berărie, ca acum 12 min. Poziția ta e veche.', 'Your crew sees you in the Beer Garden, as of 12 min ago. Your position is stale.')) + gap(16) : ''}
  ${state === 'queued' ? netAlert('queued', t('Modul incognito pornește când revii în rețea. Până atunci, gașca te vede în Berărie.', 'Incognito turns on once you’re back online. Until then your crew sees you in the Beer Garden.')) + gap(16) : ''}
  ${controls}${gap(16)}${incognito}${gap(16)}
  <div class="flex flex-col gap-(--space-stack) px-(--space-gutter-feed)">
    ${zone(t('Arenă', 'Arena'), 2, friend('MA', ago(2)) + friend('VL', ago(6)))}
    ${zone(t('Berărie', 'Beer Garden'), 1, friend('IO', ago(1)))}
    ${state === 'friendoff' ? '' : zone(t('Promenadă', 'Promenade'), 1, friend('TU', ago(14)))}
    ${zone('The Fool', 1, ana)}
    ${state === 'friendoff' ? zone(null, 1, friend('TU', t('în mod incognito', 'in incognito mode'), ic('eye-off', 'size-3.5'))) : ''}
  </div>`, { tab: 'crew' });
};

/* ---------------- U4 · Chat ---------------- */
RENDER.u4 = (state) => {
  const direct = state === 'direct';
  // Fiecare om are culoarea lui: pe nume și pe avatar.
  const incoming = (initials, body) => `<div class="flex items-end gap-2">${personAvatar(initials, 'size-6')}<div class="max-w-[262px] rounded-xl rounded-bl-[4px] border border-border bg-card px-3 py-2">${direct ? '' : `<p class="user-label-sm uppercase text-${PEOPLE[initials][1]}">${PEOPLE[initials][0]}</p>`}${body}</div></div>`;
  const text = (s) => `<p class="user-body-sm">${s}</p>`;
  const STATUS = {
    sent: ['check', t('Trimis', 'Sent'), 'text-muted-foreground'],
    delivered: ['check-check', t('Livrat', 'Delivered'), 'text-muted-foreground'],
    read: ['check-check', t('Citit', 'Read'), 'text-foreground'],
    pending: ['clock', t('În așteptare până revine rețeaua', 'Waiting for the connection'), 'text-muted-foreground'],
  };
  const outgoing = (body, status, time) => {
    const foot = status === 'failed'
      ? `<p class="user-meta mt-1 inline-flex items-center gap-1 text-destructive">${ic('circle-alert', 'size-3.5')}${t('Nu s-a trimis', 'Not sent')} · <button type="button" class="user-btn-sm rounded-sm text-primary ${FOCUS}">${t('Reîncearcă', 'Retry')}</button></p>`
      : `<p class="user-meta mt-1 inline-flex items-center gap-1 ${STATUS[status][2]}">${ic(STATUS[status][0], 'size-3.5')}${STATUS[status][1]}${time ? ' · ' + time : ''}</p>`;
    return `<div class="flex flex-col items-end"><div class="max-w-[262px] rounded-xl rounded-br-[4px] bg-secondary px-3 py-2 text-secondary-foreground">${body}</div>${foot}</div>`;
  };
  const voice = (secs) => `<div class="flex items-center gap-2.5"><button type="button" aria-label="${t('Ascultă mesajul vocal', 'Play voice message')}" class="flex size-8 shrink-0 items-center justify-center rounded-full border border-border-strong ${FOCUS}">${ic('play', 'size-4')}</button><span class="flex h-6 items-center gap-[3px]" aria-hidden="true">${[8, 14, 20, 12, 18, 24, 10, 16, 22, 9, 15, 11].map((h) => `<span class="w-[3px] rounded-full bg-muted-foreground" style="height:${h}px"></span>`).join('')}</span><span class="user-meta tabular-nums text-muted-foreground">0:${String(secs).padStart(2, '0')}</span></div>`;

  const last = state === 'pending' ? 'pending' : state === 'failed' ? 'failed' : 'sent';
  const thread = direct
    ? `${incoming('MA', text(t('Am găsit loc lângă scenă, în stânga.', 'Found a spot by the stage, on the left.')))}
       ${outgoing(text(t('Vin la voi', 'Coming to you')), 'read', '21:12')}
       ${incoming('MA', voice(9))}
       ${outgoing(text(t('Ajung în 5 minute.', 'There in 5 minutes.')), 'delivered', '21:14')}`
    : `${incoming('MA', text(t('Unde sunteți?', 'Where are you?')))}
       ${outgoing(text(t('Sunt la scenă', 'I’m at the stage')), 'read', '21:10')}
       ${incoming('VL', voice(12))}
       ${incoming('IO', text(t('Eu sunt încă la Berărie, vin după piesa asta.', 'Still at the Beer Garden, coming after this song.')))}
       ${outgoing(text(t('Vă aștept lângă turnul de sunet.', 'Waiting by the sound tower.')), 'delivered', '21:13')}
       ${outgoing(text(t('Vin la voi', 'Coming to you')), last, last === 'sent' ? '21:14' : '')}`;

  const quick = [t('Sunt la scenă', 'I’m at the stage'), t('Vin la voi', 'Coming to you'), t('Unde sunteți?', 'Where are you?')];
  const bottom = `<div class="absolute inset-x-0 bottom-0 border-t border-border bg-background pt-3 pb-7">
    <div class="flex gap-2 overflow-x-auto px-(--space-gutter) [scrollbar-width:none]" aria-label="${t('Răspunsuri rapide', 'Quick replies')}">${quick.map((q) => btn(q, { v: 'outline', s: 'pill', cls: 'dark:border-border-strong' })).join('')}</div>
    <div class="mt-3 flex items-center gap-2 px-(--space-gutter)">
      <label class="min-w-0 flex-1"><span class="sr-only">${t('Mesaj', 'Message')}</span><input data-slot="input" type="text" placeholder="${t('Scrie un mesaj', 'Write a message')}" class="${INPUT} dark:border-border-strong"></label>
      ${btn(ic('mic', 'size-[18px]'), { v: 'outline', s: 'icon-sm', cls: 'size-9! rounded-full!', attrs: `aria-label="${t('Mesaj vocal, cel mult 30 s', 'Voice message, 30 s at most')}"` })}
      ${btn(ic('send', 'size-[18px]'), { s: 'icon-sm', cls: 'size-9! rounded-full!', attrs: `aria-label="${t('Trimite', 'Send')}"` })}
    </div>
  </div>`;

  const right = direct ? tag(t('Arenă', 'Arena'), ic('map-pin')) : secondaryBadge(`${ic('users', 'size-3')} 5`);
  return phone(`${detailHeader(direct ? 'Mara' : CREW(), right)}${gap(16)}
  ${state === 'pending' ? netAlert('offline', t('Mesajele pleacă singure când revine rețeaua.', 'Messages go out on their own once the connection is back.')) + gap(16) : ''}
  <div class="flex flex-col gap-3 px-(--space-gutter) pb-[150px]">${thread}</div>`, { bottom });
};

/* ---------------- U5 · Ofertă primită ---------------- */
// Oferta vine ca un card în Acasă. De acolo se deschide pagina ofertei, cu detalii și o bucată de hartă.
RENDER.u5 = (state) => {
  const homeHeader = `<header class="flex items-center gap-[10.5px] px-(--space-gutter)">
    <span role="img" aria-label="${t('Loc pentru sigla aplicației', 'App logo placeholder')}" class="h-[31px] w-[25.5px] shrink-0 rounded-sm border border-dashed border-border-strong"></span><span class="-mr-[5px]"></span>
    <label class="relative block min-w-0 flex-1">${ic('search', 'pointer-events-none absolute top-1/2 left-[11px] size-4 -translate-y-1/2 text-foreground')}<input type="search" data-slot="input" aria-label="${t('Caută', 'Search')}" placeholder="${t('Caută un stand…', 'Search for a booth…')}" class="${INPUT} user-caption h-[35px]! rounded-sm! pr-2.5 pl-[34px]!"></label>
    ${iconBtn('bell', t('Notificări', 'Notifications'))}${iconBtn('user', t('Profil', 'Profile'))}
  </header>`;

  if (state === 'home' || state === 'off') {
    const card = offerCard({ thumb: 'BT', title: MATCH(), badge: statusBadge('bg-success', t('Activă', 'Active')), sub: t('BT · Promenadă · mai ține 24 min', 'BT · Promenade · 24 min left'), leftFig: '20 min', leftLabel: t('Cât stai', 'Time to stay'), rightTop: t('Primești', 'You get'), rightFig: t('+50 stele', '+50 stars'), rightNote: t('pe brățară, după meci', 'on your wristband, after the match'), button: cardButton(`${t('Vezi oferta', 'See the offer')} ${ic('arrow-right', 'size-5')}`) });
    // Restul paginii Acasă: tiparele kitului măsurate în aplicație (cap de secțiune, carusel cu afișe, carduri de acțiune).
    const poster = (tone, zone, big, title, date) => `<article class="w-[224px] shrink-0 overflow-hidden rounded-[18.5px] border border-foreground bg-card">
      <div class="flex aspect-[224/317] flex-col justify-end gap-1 border-b border-foreground ${tone} p-4 text-brand-foreground"><span class="user-label uppercase">${zone}</span><span class="font-heading text-[24px] leading-[27px] font-black uppercase">${big}</span></div>
      <div class="px-[15px] pt-[12px] pb-[15px]"><h3 class="user-poster-title-sm line-clamp-2 min-h-[33px]">${title}</h3><p class="user-caption mt-[5px] text-muted-foreground">${date}</p><p class="mt-[9px]"><span data-slot="badge" class="user-caption inline-flex h-[23.5px] w-fit items-center rounded-[4px] bg-primary px-2 whitespace-nowrap text-primary-foreground">${zone}</span></p></div>
    </article>`;
    const action = (tone, icon, title, body, label) => `<article class="rounded-lg border border-${tone} bg-background px-[18.5px] pt-[17.5px] pb-[17px]">
      <div class="flex items-start justify-between gap-4"><h3 class="user-card-title">${title}</h3><span class="-mr-[1.5px] flex size-[39px] shrink-0 items-center justify-center rounded-sm border border-${tone} text-${tone}">${ic(icon, 'size-6')}</span></div>
      <p class="user-body-card mt-[10.5px] text-subtle-foreground">${body}</p>
      ${btn(`${label} ${ic('arrow-right')}`, { v: 'ghost', s: 'pill', cls: `mt-[10px] w-full bg-${tone}! text-brand-foreground!` })}
    </article>`;
    const rest = `${gap(36)}
    <div class="flex items-center justify-between gap-4 pl-(--space-gutter) pr-[22.5px]"><h2 class="user-section">${t('Activări<br><span class="text-primary">lângă tine</span>', 'Activations<br><span class="text-primary">near you</span>')}</h2><a href="#" class="user-btn inline-flex shrink-0 items-center gap-0.5 rounded-sm text-foreground ${FOCUS}">${t('Vezi tot', 'See all')} ${ic('arrow-right', 'size-3.5 text-primary')}</a></div>${gap(16)}
    <div class="flex gap-(--space-grid) overflow-x-auto pl-(--space-gutter-feed) [scrollbar-width:none]">
      ${poster('bg-tone-violet', t('Promenadă', 'Promenade'), t('Padel<br>cu BT', 'Padel<br>with BT'), t('Terenul de padel BT: meciuri toată ziua', 'BT padel court: matches all day'), t('24 iunie', '24 June'))}
      ${poster('bg-tone-sky', t('Arenă', 'Arena'), t('Colțul<br>foto', 'Photo<br>corner'), t('Colțul foto de la intrarea în Arenă', 'The photo corner at the Arena entrance'), t('24 iunie', '24 June'))}
    </div>${gap(36)}
    <div class="flex flex-col gap-[14.5px] px-(--space-gutter)">
      ${action('tone-sky', 'users', t('Găsește-ți gașca', 'Find your crew'), t('Vezi în ce zonă sunt prietenii tăi și scrie-le, chiar și când nu ai semnal.', 'See which zone your friends are in and message them, even with no signal.'), t('Deschide gașca', 'Open crew'))}
      ${action('tone-violet', 'map-pin', t('Harta festivalului', 'Festival map'), t('Zone, standuri și scene, toate într-un loc.', 'Zones, booths and stages, all in one place.'), t('Deschide harta', 'Open map'))}
      ${action('tone-yellow', 'star', t('Stelele tale', 'Your stars'), t('Vezi câte stele ai pe brățară și unde le poți cheltui.', 'See how many stars are on your wristband and where to spend them.'), t('Vezi stelele', 'See stars'))}
    </div>`;
    // border-tone-sky border-tone-violet border-tone-yellow text-tone-sky text-tone-violet text-tone-yellow bg-tone-sky! bg-tone-violet! bg-tone-yellow!
    return phone(`${homeHeader}${gap(30)}
    <div class="px-(--space-gutter-feed)"><h2 class="user-section-lg">${t('<span class="text-primary">Oferte</span> pentru tine', '<span class="text-primary">Offers</span> for you')}</h2><p class="user-body-sm mt-[5.5px] text-muted-foreground">${state === 'off' ? t('Ofertele sunt oprite. Nu mai primești notificări de la branduri. Gașca și chatul rămân.', 'Offers are off. You no longer get notifications from brands. Your crew and chat stay.') : t('Vin de la brandurile din festival. Stelele ajung pe brățară.', 'From the brands at the festival. Stars go on your wristband.')}</p></div>${gap(12)}
    ${state === 'off' ? `<div class="px-(--space-gutter)">${gap(8)}${pageButton(t('Pornește ofertele', 'Turn on offers'), { arrow: false })}</div>` : `<div class="px-(--space-gutter-feed)">${card}</div>`}${rest}`, { tab: 'home' });
  }

  const generic = state === 'generic';
  const V = {
    active: { badge: statusBadge('bg-success', t('Activă', 'Active')), left: t('mai ține 24 min', '24 min left') },
    expired: { badge: statusBadge('bg-muted-foreground', t('Expirată', 'Expired')), left: t('s-a încheiat la 21:30', 'ended at 21:30'), muted: true, disabled: true, note: t('Oferta s-a încheiat. Următoarea apare în Acasă.', 'This offer has ended. The next one shows up in Home.') },
    budget: { badge: statusBadge('bg-warning', t('Stele terminate', 'Out of stars')), left: t('mai ține 24 min', '24 min left'), muted: true, disabled: true, note: t('BT a dat toate stelele pentru oferta asta.', 'BT has given out all the stars for this offer.') },
    used: { badge: statusBadge('bg-success', t('Folosită', 'Used')), left: t('azi, la 20:47', 'today at 20:47'), cta: t('Vezi stelele', 'See your stars'), arrow: true, note: t('Ai primit stelele. O ofertă se folosește o singură dată.', 'You got the stars. An offer can be used once.') },
    offline: { badge: statusBadge('bg-success', t('Activă', 'Active')), left: t('mai ținea 24 min', 'had 24 min left') },
    queued: { badge: statusBadge('bg-success', t('Activă', 'Active')), left: t('mai ține 24 min', '24 min left') },
    generic: { badge: secondaryBadge(t('Ofertă generică', 'Generic offer')), left: t('mai ține 24 min', '24 min left') },
  }[state];

  const step = (icon, text) => `<li class="flex items-start gap-3">${ic(icon, 'mt-0.5 size-5 shrink-0 text-primary')}<span class="user-body-sm">${text}</span></li>`;
  const figures = `<div class="px-(--space-gutter-feed)"><div class="rounded-xl border border-border bg-card px-[14px] pt-[8px] pb-[14px]"><div class="grid grid-cols-[169px_1fr]">
      <div class="pt-[19.5px]"><p class="user-figure">20 min</p><p class="user-label-sm mt-[4px] uppercase text-muted-foreground">${t('Cât stai', 'Time to stay')}</p></div>
      <div><p class="user-body-sm leading-[19.5px]! text-muted-foreground">${state === 'used' ? t('Ai primit', 'You got') : t('Primești', 'You get')}</p><p class="user-figure ${V.muted ? 'text-muted-foreground' : 'text-primary'}">${t('+50 stele', '+50 stars')}</p><p class="user-meta mt-[4.5px] text-muted-foreground">${V.left}</p></div>
    </div></div></div>`;
  // Harta e neutră; doar locul ofertei e colorat. La oferta generică nu e colorat nimic: nu are zonă.
  const snippet = `<div class="px-(--space-gutter-feed)"><div class="relative overflow-hidden rounded-xl border border-border">${generic ? venueMap({ ratio: 358 / 170 }) : venueMap({ focus: 'padel', span: 230, ratio: 358 / 170, highlight: true, dy: 14 })}${generic ? '' : `<span class="absolute bottom-2.5 left-1/2 -translate-x-1/2"><span class="user-caption inline-flex h-[23.5px] items-center gap-1 rounded-[4px] bg-primary px-2 whitespace-nowrap text-primary-foreground [&>svg]:size-3">${ic('map-pin')}${COURT()} · ${t('Promenadă', 'Promenade')}</span></span>`}</div></div>`;

  return phone(`${detailHeader(MATCH())}${gap(14)}
  <div class="flex items-center gap-2 px-(--space-gutter)">${V.badge}${tag('BT')}</div>${gap(12)}
  ${state === 'offline' ? netAlert('offline', t('Oferta e cea de acum 6 min. Poate s-a schimbat între timp.', 'This is the offer as of 6 min ago. It may have changed since.')) + gap(14) : ''}
  ${state === 'queued' ? netAlert('queued', t('Ai oprit ofertele. Alegerea pleacă atunci când revii în rețea.', 'You turned offers off. Your choice is sent once you’re back online.')) + gap(14) : ''}
  <p class="user-lead px-(--space-gutter-feed)">${generic ? t('BT te așteaptă la meciul de padel din festival. Treci când vrei.', 'BT is waiting for you at the festival padel match. Drop by anytime.') : t('Participi la meciul de padel organizat de BT și primești 50 de stele.', 'Join the padel match organised by BT and get 50 stars.')}</p>${gap(16)}
  ${generic ? '' : `<ul class="flex flex-col gap-3 px-(--space-gutter)">
    ${step('map-pin', t('Vii la terenul de padel BT, în Promenadă.', 'Come to the BT padel court, in the Promenade.'))}
    ${step('clock', t('Stai la meci cel puțin 20 de minute.', 'Stay at the match for at least 20 minutes.'))}
    ${step('star', t('Stelele ajung singure pe brățară. Nu scanezi și nu apeși nimic.', 'The stars reach your wristband on their own. Nothing to scan or tap.'))}
  </ul>${gap(16)}${figures}${gap(14)}`}
  ${snippet}${gap(14.5)}
  <div class="px-(--space-gutter)">
    ${generic ? pageButton(t('Pornește locația', 'Turn on location'), { arrow: false }) : pageButton(V.cta || t('Merg la meci', 'Go to the match'), { arrow: !!V.arrow, attrs: V.disabled ? 'disabled' : '' })}
    ${generic ? `<p class="user-body-sm mt-[14px] text-center text-muted-foreground">${t('Fără locație nu primești stele: vizita nu poate fi confirmată.', 'Without location you get no stars: the visit can’t be confirmed.')}</p>` : V.note ? `<p class="user-body-sm mt-[14px] text-center text-muted-foreground">${V.note}</p>` : ''}
    ${state === 'queued' ? '' : pageLink(t('Oprește ofertele', 'Turn off offers'))}
  </div>`, { tab: 'home' });
};

/* ---------------- U6 · Stele primite (Profil) ---------------- */
// Pagină de profil clasică: avatar, stele, intrare spre locurile unde le cheltui, vizite, setări.
RENDER.u6 = (state) => {
  const balance = state === 'zero' ? 0 : state === 'first' ? 50 : 1240;
  const visit = (stand, meta, stars, pending = false) => `<li class="flex items-center gap-3 border-t border-border py-3 first:border-t-0"><div class="min-w-0 flex-1"><p class="user-btn truncate">${stand}</p><p class="user-meta text-muted-foreground">${meta}</p></div>${pending ? statusBadge('bg-warning', t('În așteptare', 'Pending')) : ''}<p class="user-card-title tabular-nums ${pending ? 'text-muted-foreground' : ''}">+${stars}</p></li>`;
  const first = visit(`${MATCH()} · BT`, t('Promenadă · azi, 20:47 · 20 min', 'Promenade · today, 20:47 · 20 min'), 50, state === 'queued');
  const older = visit(t('Colțul foto', 'Photo corner'), t('Arenă · azi, 18:20 · 3 min', 'Arena · today, 18:20 · 3 min'), 30) + visit(t('Roata norocului', 'Wheel of fortune'), t('Berărie · ieri, 22:05 · 4 min', 'Beer Garden · yesterday, 22:05 · 4 min'), 120);

  const header = `<header class="flex items-center gap-[10.5px] px-(--space-gutter)"><h1 class="user-page-title flex-1">${t('Profil', 'Profile')}</h1>${iconBtn('settings', t('Setări', 'Settings'))}</header>`;
  const identity = `<div class="flex items-center gap-4 px-(--space-gutter)"><span data-slot="avatar" class="relative flex size-16 shrink-0 overflow-hidden rounded-full select-none"><span class="flex size-full items-center justify-center rounded-full bg-muted text-xl text-muted-foreground">AP</span></span><div class="min-w-0"><p class="user-card-title-lg truncate">Andrei Pop</p><p class="user-body-sm mt-[3px] text-muted-foreground">${t('Gașca', 'Crew')} ${CREW()} · ${t('5 oameni', '5 people')}</p></div></div>`;
  const stars = `<div class="px-(--space-gutter-feed)"><div class="rounded-xl border border-border bg-card p-[14px]">
    <p class="user-label uppercase text-muted-foreground">${t('Stelele tale', 'Your stars')}</p>
    <p class="user-page-title mt-1 tabular-nums"><span class="text-primary">${num(balance)}</span></p>
    <p class="user-body-sm mt-[3px] text-muted-foreground">${state === 'zero' ? t('Mergi la o ofertă și stelele vin singure pe brățară.', 'Go to an offer and the stars reach your wristband on their own.') : t('Sunt pe brățară.', 'They’re on your wristband.')}</p>
    ${cardButton(`${t('Unde le cheltui', 'Where to spend them')} ${ic('arrow-right', 'size-5')}`)}
  </div></div>`;
  const chevron = (value) => `<span class="user-meta inline-flex items-center gap-1 text-muted-foreground">${value}${ic('chevron-right', 'size-4')}</span>`;
  const settings = `<div class="px-(--space-gutter-feed)"><h2 class="user-section-sm">${t('Setări', 'Settings')}</h2><div class="mt-2 rounded-xl border border-border bg-card px-[14px]">
    ${settingRow(`<label for="set-oferte">${t('Oferte de la branduri', 'Offers from brands')}</label>`, t('Notificări când ești aproape de un stand.', 'Notifications when you’re near a booth.'), switchEl('set-oferte', true, t('Oferte de la branduri', 'Offers from brands')))}
    ${settingRow(`<label for="set-incognito">${t('Mod incognito', 'Incognito mode')}</label>`, t('Gașca nu te vede pe zone.', 'Your crew can’t see your zone.'), switchEl('set-incognito', false, t('Mod incognito', 'Incognito mode')))}
    ${settingRow(t('Limbă', 'Language'), '', chevron(t('Română', 'English')))}
  </div></div>`;
  const visits = `<div class="px-(--space-gutter-feed)"><h2 class="user-section-sm">${t('<span class="text-primary">Vizite</span> verificate', 'Verified <span class="text-primary">visits</span>')}</h2>${state === 'zero' ? `<p class="user-body-sm mt-[7px] text-muted-foreground">${t('Încă nu ai nicio vizită verificată.', 'No verified visits yet.')}</p>` : `<ul class="mt-2 rounded-xl border border-border bg-card px-[14px]">${first}${state === 'first' ? '' : older}</ul>`}</div>`;

  return phone(`${header}${gap(22)}${identity}${gap(22)}
  ${state === 'offline' ? netAlert('offline', t('Soldul e cel de acum 9 min.', 'This is your balance as of 9 min ago.')) + gap(16) : ''}
  ${state === 'queued' ? netAlert('queued', t('+50 de stele de la BT ajung pe brățară când revii în rețea.', '+50 stars from BT reach your wristband once you’re back online.')) + gap(16) : ''}
  ${state === 'default' || state === 'first' ? banner(state === 'first' ? t('Prima ta recompensă: +50 de stele de la BT, pentru meciul de padel.', 'Your first reward: +50 stars from BT, for the padel match.') : t('+50 de stele de la BT, pentru meciul de padel.', '+50 stars from BT, for the padel match.'), t('Vezi', 'See')) + gap(16) : ''}
  ${stars}${gap(24)}${visits}${gap(24)}${settings}`, { tab: 'profile' });
};
