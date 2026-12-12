import { useState, type ReactNode } from 'react'
import { Camera, Check, Plus, Share2, Ticket } from 'lucide-react'
import { normalizeCode } from '../../mesh/crypto'
import { useSquad } from '../../state/squad'
import { useLang, useT } from '../i18n'
import { Btn, cx, DetailHeader, FieldCard, Gap, INPUT, LABEL, NetAlert, PageButton, Phone, Sheet } from '../kit'
import { useIntranet } from '../state'
import { addTicket, createCrew, formatCode, joinCrew, MAX_CREW, parseCrewQr, qrPayload, shareCode, ticketOk, validCode } from './actions'
import { Qr } from './Qr'
import { Scanner } from './Scanner'

function Overlay({ children }: { children: ReactNode }) {
  return <div data-theme="dark" className="contents">{children}</div>
}

function NickField({ nick, setNick, id }: { nick: string; setNick(v: string): void; id: string }) {
  const t = useT()
  return (
    <div className="grid gap-2">
      <label htmlFor={id} className={LABEL}>{t('Cum te cheamă?', 'What’s your name?')}</label>
      <input id={id} data-slot="input" type="text" value={nick} onChange={e => setNick(e.target.value)} maxLength={24} autoComplete="nickname" placeholder={t('de exemplu Andrei', 'for example Andrei')} className={cx(INPUT, 'dark:border-border-strong')} />
      <p className="text-sm text-muted-foreground">{t('Așa te vede gașca în listă și în chat.', 'This is how your crew sees you in the list and in chat.')}</p>
    </div>
  )
}

export function JoinCrew() {
  const t = useT()
  const hasNick = useSquad(s => !!s.profile?.nick.trim())
  const [nick, setNick] = useState('')
  const [code, setCode] = useState('')
  const [tried, setTried] = useState(false)
  const [naming, setNaming] = useState(false)
  const [askNick, setAskNick] = useState(false)
  const [name, setName] = useState('')
  const [scan, setScan] = useState(false)
  const [scanErr, setScanErr] = useState(false)
  const [busy, setBusy] = useState(false)
  const nickOk = hasNick || nick.trim().length > 0
  const codeOk = validCode(code)
  const codeErr = tried && !codeOk
  const join = async () => {
    setTried(true)
    if (!codeOk || !nickOk || busy) return
    setBusy(true)
    await joinCrew({ code, name: '' }, nick)
    setBusy(false)
  }
  const create = async () => {
    if (!name.trim() || !nickOk || busy) return
    setBusy(true)
    await createCrew(name, nick)
    setBusy(false)
  }
  const scanned = (text: string) => {
    setScan(false)
    const sq = parseCrewQr(text)
    if (!sq) { setScanErr(true); return }
    setScanErr(false)
    setCode(sq.code)
    if (nickOk) void joinCrew(sq, nick)
  }
  const cta = (
    <div className="absolute inset-x-0 bottom-(--size-tabbar) bg-background px-(--space-gutter) pt-3 pb-4">
      <PageButton arrow={false} disabled={!nickOk || busy} onClick={() => void join()}>{t('Intră în gașcă', 'Join crew')}</PageButton>
    </div>
  )
  return (
    <>
      <Phone bottom={cta}>
        <DetailHeader title={t('Gașca ta', 'Crew')} onBack={() => useIntranet.getState().setCrewView('consent')} />
        <Gap h={14} />
        <p className="user-body-sm px-(--space-gutter) text-muted-foreground">{t('Intri în gașca prietenilor tăi. O gașcă are între 2 și 12 oameni.', 'Join your friends’ crew. A crew has 2 to 12 people.')}</p>
        <div className="px-(--space-gutter)"><Btn v="outline" s="pill" className="mt-3 dark:border-border-strong" onClick={() => { setAskNick(!nickOk); setNaming(true) }}><Plus className="size-4" /> {t('N-au gașcă? Fă tu una nouă', 'No crew yet? Start a new one')}</Btn></div>
        {!hasNick && <><Gap h={22} /><div className="px-(--space-gutter)"><NickField id="nick" nick={nick} setNick={setNick} /></div></>}
        <Gap h={28} />
        <div className="px-(--space-gutter-feed)"><h2 className="user-section-lg">{t('Intră în', 'Join a')} <span className="text-primary">{t('gașcă', 'crew')}</span></h2></div>
        <Gap h={12} />
        <form className="grid gap-2 px-(--space-gutter)" onSubmit={e => { e.preventDefault(); void join() }}>
          <label htmlFor="cod-gasca" className={LABEL}>{t('Codul găștii', 'Crew code')}</label>
          <div className="flex items-center gap-2">
            <input id="cod-gasca" data-slot="input" type="text" value={code} onChange={e => { setCode(e.target.value.toUpperCase()); setScanErr(false) }} placeholder={t('de exemplu VAYA-YBLK', 'for example VAYA-YBLK')} maxLength={9} autoCapitalize="characters" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="go" aria-invalid={codeErr || scanErr || undefined} aria-describedby="cod-gasca-help" className={cx(INPUT, 'dark:border-border-strong')} />
            <Btn v="outline" s="icon-sm" className="size-9! dark:border-border-strong" label={t('Fotografiază codul găștii', 'Photograph the crew code')} onClick={() => setScan(true)}><Camera className="size-[18px]" /></Btn>
          </div>
          <p id="cod-gasca-help" className={cx('text-sm', codeErr || scanErr ? 'text-destructive' : 'text-muted-foreground')}>
            {scanErr ? t('Codul fotografiat nu e al unei găști. Încearcă din nou.', 'That code isn’t a crew code. Try again.')
              : codeErr ? t(`Codul are 8 caractere (${normalizeCode(code).length}/8).`, `The code has 8 characters (${normalizeCode(code).length}/8).`)
              : t('Scrie codul sau fotografiază codul găștii.', 'Type the code or photograph the crew code.')}
          </p>
        </form>
        <Gap h={90} />
      </Phone>
      {naming && (
        <Overlay>
          <Sheet onClose={() => setNaming(false)}>
            <form onSubmit={e => { e.preventDefault(); void create() }}>
              <h2 className="user-card-title-lg">{t('Cum se numește gașca?', 'What’s your crew called?')}</h2>
              <p className="user-body-sm mt-[7px] text-muted-foreground">{t('Prietenii o găsesc după codul ei, iar numele îl văd când intră.', 'Friends find it by its code and see the name once they join.')}</p>
              {askNick && <div className="mt-4"><NickField id="nick-nou" nick={nick} setNick={setNick} /></div>}
              <div className="mt-4 grid gap-2"><label htmlFor="nume-nou" className={LABEL}>{t('Numele găștii', 'Crew name')}</label><input id="nume-nou" data-slot="input" type="text" value={name} onChange={e => setName(e.target.value)} maxLength={40} autoFocus placeholder={t('de exemplu Astronauții', 'for example The Astronauts')} className={cx(INPUT, 'dark:border-border-strong')} /></div>
              <div className="mt-[14.5px]"><PageButton arrow={false} disabled={!name.trim() || !nickOk || busy} onClick={() => void create()}>{t('Creează gașca', 'Create crew')}</PageButton></div>
            </form>
          </Sheet>
        </Overlay>
      )}
      {scan && <Overlay><Scanner title={t('Fotografiază codul găștii', 'Photograph the crew code')} hint={t('Ține codul QR de pe telefonul prietenului în pătrat.', 'Hold the QR code from your friend’s phone inside the square.')} onResult={scanned} onClose={() => setScan(false)} /></Overlay>}
    </>
  )
}

export function CrewCreated() {
  const t = useT()
  const lang = useLang(s => s.lang)
  const squad = useSquad(s => s.squad)!
  const count = useSquad(s => Object.keys(s.friends).length) + 1
  const offline = useSquad(s => s.links.length === 0)
  const [ticket, setTicket] = useState<'closed' | 'open' | 'wrong' | 'ok'>('closed')
  const [value, setValue] = useState('')
  const [scan, setScan] = useState(false)
  const [shared, setShared] = useState<string | null>(null)
  const name = squad.name || t('Gașca ta', 'Your crew')
  const check = async (raw: string) => {
    setValue(raw)
    setTicket(ticketOk(raw) ? 'ok' : 'wrong')
    await addTicket(raw)
  }
  const scanned = (text: string) => {
    setScan(false)
    const sq = parseCrewQr(text)
    if (sq && sq.code === formatCode(squad.code)) { setTicket('closed'); return }
    setTicket('open')
    void check(text)
  }
  const share = async () => {
    const r = await shareCode(squad.code, squad.name, lang)
    setShared(r === 'copied' ? t('Codul e copiat. Trimite-l prietenilor.', 'Code copied. Send it to your friends.') : r === 'failed' ? t(`Nu am putut trimite codul. Spune-le: ${squad.code}`, `Couldn’t share the code. Tell them: ${squad.code}`) : null)
  }
  return (
    <>
      <Phone>
        <DetailHeader title={name} onBack={() => useIntranet.getState().setCrewView('zones')} />
        <Gap h={14} />
        <p className="user-body-sm px-(--space-gutter) text-muted-foreground">{t(`Gașca e făcută. Arată codul prietenilor sau adaugă-i tu. Sunteți ${count} din ${MAX_CREW}.`, `Your crew is set up. Show friends the code or add them yourself. You’re ${count} of ${MAX_CREW}.`)}</p>
        <Gap h={16} />
        {offline && <><NetAlert kind="offline" text={t('Codul găștii se vede și acum. Membrii noi apar când revii.', 'The crew code still shows. New members appear when you’re back.')} /><Gap h={16} /></>}
        <div className="px-(--space-gutter-feed)">
          <div className="flex flex-col items-center rounded-xl border border-border bg-card p-[14px] text-center">
            <Qr text={qrPayload(squad.code, squad.name)} label={t(`Codul QR al găștii, ${squad.code}`, `Crew QR code, ${squad.code}`)} />
            <p className="user-card-title mt-3">{name}</p>
            <p className="user-btn mt-1 tracking-[0.12em] tabular-nums" aria-label={t(`Codul găștii: ${squad.code}`, `Crew code: ${squad.code}`)}>{squad.code}</p>
            <p className="user-meta mt-1 text-muted-foreground">{t('Codul găștii. Cine îl fotografiază intră direct.', 'The crew code. Anyone who photographs it joins directly.')}</p>
            <Btn v="outline" s="pill" className="mt-3 dark:border-border-strong" onClick={() => void share()}><Share2 className="size-4" /> {t('Trimite codul', 'Share the code')}</Btn>
            {shared && <p role="status" className="user-meta mt-2 text-muted-foreground">{shared}</p>}
          </div>
        </div>
        <Gap h={24} />
        <div className="px-(--space-gutter-feed)"><h2 className="user-section-sm">{t('Adaugă', 'Add')} <span className="text-primary">{t('membri', 'members')}</span></h2></div>
        <Gap h={10} />
        <div className="flex flex-col gap-[10.5px] px-(--space-gutter)">
          <FieldCard icon={<Ticket />} label={t('Cod de bilet', 'Ticket code')} value={t('Scrie codul prietenului', 'Type your friend’s code')} onClick={() => setTicket(ticket === 'closed' ? 'open' : 'closed')} />
          {ticket !== 'closed' && (
            <form className="grid gap-2" onSubmit={e => { e.preventDefault(); void check(value) }}>
              <label htmlFor="cod" className={LABEL}>{t('Codul de pe biletul prietenului', 'The code on your friend’s ticket')}</label>
              <div className="flex items-center gap-2">
                <input id="cod" data-slot="input" type="text" value={value} onChange={e => { setValue(e.target.value.toUpperCase()); if (ticket !== 'open') setTicket('open') }} placeholder="NB-2027-A" autoCapitalize="characters" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="done" maxLength={16} aria-invalid={ticket === 'wrong' || undefined} aria-describedby={ticket === 'wrong' ? 'cod-err' : ticket === 'ok' ? 'cod-ok' : undefined} className={cx(INPUT, 'dark:border-border-strong')} />
                <Btn v="outline" s="pill" type="submit" className="dark:border-border-strong" disabled={!value.trim()}>{t('Adaugă', 'Add')}</Btn>
              </div>
              {ticket === 'wrong' && <p id="cod-err" className="text-sm text-destructive">{t('Cod greșit. Verifică-l și scrie-l din nou.', 'Wrong code. Check it and type it again.')}</p>}
              {ticket === 'ok' && <p id="cod-ok" role="status" className="inline-flex items-center gap-1 text-sm text-muted-foreground"><Check className="size-3.5" aria-hidden />{t('Bilet găsit. Prietenii apar în gașcă în câteva secunde.', 'Ticket found. Your friends show up in the crew in a few seconds.')}</p>}
            </form>
          )}
          <FieldCard icon={<Camera />} label={t('Poză cu biletul', 'Photo of the ticket')} value={t('Fotografiază biletul lui', 'Photograph their ticket')} onClick={() => setScan(true)} />
        </div>
        <Gap h={14.5} />
        <div className="px-(--space-gutter)"><PageButton onClick={() => useIntranet.getState().setCrewView('zones')}>{t('Vezi gașca', 'See your crew')}</PageButton></div>
      </Phone>
      {scan && <Overlay><Scanner title={t('Fotografiază biletul', 'Photograph the ticket')} hint={t('Ține codul de pe bilet în pătrat.', 'Hold the code on the ticket inside the square.')} onResult={scanned} onClose={() => setScan(false)} /></Overlay>}
    </>
  )
}
