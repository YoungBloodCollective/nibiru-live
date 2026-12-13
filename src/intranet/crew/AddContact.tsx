import { useEffect, useState } from 'react'
import { Camera, Share2, UserPlus } from 'lucide-react'
import { useSquad } from '../../state/squad'
import { useLang, useT } from '../i18n'
import { Btn, cx, DetailHeader, Gap, INPUT, LABEL, PageButton, Phone } from '../kit'
import { useIntranet } from '../state'
import { addContactFrom, ensureNick, myContactPayload, parseContact, shareContact } from './actions'
import { Qr } from './Qr'
import { Scanner } from './Scanner'

export function AddContact() {
  const t = useT()
  const lang = useLang(s => s.lang)
  const hasNick = useSquad(s => !!s.profile?.nick.trim())
  const myNick = useSquad(s => s.profile?.nick ?? '')
  const pending = useIntranet(s => s.pendingContact)
  const [payload, setPayload] = useState('')
  const [nick, setNick] = useState('')
  const [scan, setScan] = useState(false)
  const [err, setErr] = useState(false)
  const [shared, setShared] = useState<string | null>(null)
  const { setCrewView, setPendingContact } = useIntranet.getState()
  useEffect(() => { if (hasNick) void myContactPayload().then(setPayload) }, [hasNick, myNick])
  const them = pending ? parseContact(pending) : null
  const add = async (text: string) => {
    const ok = await addContactFrom(text, nick)
    setErr(!ok)
    if (ok) setPendingContact(null)
  }
  const scanned = (text: string) => {
    setScan(false)
    if (!parseContact(text)) { setErr(true); return }
    if (!hasNick && !nick.trim()) { setPendingContact(text); return }
    void add(text)
  }
  const share = async () => {
    const r = await shareContact(payload, lang)
    setShared(r === 'copied' ? t('Linkul e copiat. Trimite-l cui vrei să-ți scrie.', 'Link copied. Send it to whoever you want to hear from.') : r === 'failed' ? t('Nu am putut trimite linkul.', 'Couldn’t share the link.') : null)
  }
  const nickField = !hasNick && (
    <div className="grid gap-2 px-(--space-gutter)">
      <label htmlFor="nick-contact" className={LABEL}>{t('Cum te cheamă?', 'What’s your name?')}</label>
      <input id="nick-contact" data-slot="input" type="text" value={nick} onChange={e => setNick(e.target.value)} maxLength={24} autoComplete="nickname" placeholder={t('de exemplu Andrei', 'for example Andrei')} className={cx(INPUT, 'dark:border-border-strong')} />
      <p className="text-sm text-muted-foreground">{t('Așa te vede contactul în conversație.', 'This is how your contact sees you in the chat.')}</p>
    </div>
  )
  return (
    <>
      <Phone>
        <DetailHeader title={t('Contact nou', 'New contact')} onBack={() => { setPendingContact(null); setCrewView('inbox') }} />
        <Gap h={14} />
        {them ? (
          <>
            <p className="user-body-sm px-(--space-gutter) text-muted-foreground">{t(`${them.nick || 'Cineva'} vrea să vă scrieți 1:1. Mesajele le vedeți doar voi doi.`, `${them.nick || 'Someone'} wants to chat one-to-one. Only the two of you see the messages.`)}</p>
            <Gap h={18} />
            {nickField}
            {nickField && <Gap h={18} />}
            <div className="px-(--space-gutter)"><PageButton arrow={false} disabled={!hasNick && !nick.trim()} onClick={() => void add(pending!)}><UserPlus className="size-5" /> {t(`Adaugă pe ${them.nick || 'contact'}`, `Add ${them.nick || 'contact'}`)}</PageButton></div>
            {err && <p className="user-meta mt-2 px-(--space-gutter) text-destructive">{t('Nu am putut adăuga contactul. Încearcă din nou.', 'Couldn’t add the contact. Try again.')}</p>}
          </>
        ) : (
          <>
            <p className="user-body-sm px-(--space-gutter) text-muted-foreground">{t('Arată-i codul tău sau fotografiază-l pe al lui. Mesajele le vedeți doar voi doi.', 'Show them your code or photograph theirs. Only the two of you see the messages.')}</p>
            <Gap h={16} />
            {hasNick ? (
              <div className="px-(--space-gutter-feed)">
                <div className="flex flex-col items-center rounded-xl border border-border bg-card p-[14px] text-center">
                  {payload && <Qr text={payload} label={t(`Codul tău de contact, ${myNick}`, `Your contact code, ${myNick}`)} />}
                  <p className="user-card-title mt-3">{myNick}</p>
                  <p className="user-meta mt-1 text-muted-foreground">{t('Codul tău de contact. Cine îl fotografiază îți poate scrie.', 'Your contact code. Whoever photographs it can message you.')}</p>
                  <Btn v="outline" s="pill" className="mt-3 dark:border-border-strong" disabled={!payload} onClick={() => void share()}><Share2 className="size-4" /> {t('Trimite linkul', 'Share the link')}</Btn>
                  {shared && <p role="status" className="user-meta mt-2 text-muted-foreground">{shared}</p>}
                </div>
              </div>
            ) : <>{nickField}<Gap h={12} /><div className="px-(--space-gutter)"><Btn v="outline" s="pill" className="dark:border-border-strong" disabled={!nick.trim()} onClick={() => ensureNick(nick)}>{t('Arată codul meu', 'Show my code')}</Btn></div></>}
            <Gap h={16} />
            <div className="px-(--space-gutter)"><PageButton arrow={false} onClick={() => { setErr(false); setScan(true) }}><Camera className="size-5" /> {t('Fotografiază codul lui', 'Photograph their code')}</PageButton></div>
            {err && <p className="user-meta mt-2 px-(--space-gutter) text-destructive">{t('Codul fotografiat nu e un cod de contact. Încearcă din nou.', 'That isn’t a contact code. Try again.')}</p>}
          </>
        )}
      </Phone>
      {scan && <div data-theme="dark" className="contents"><Scanner title={t('Fotografiază codul lui', 'Photograph their code')} hint={t('Ține codul QR de pe telefonul lui în pătrat.', 'Hold the QR code from their phone inside the square.')} onResult={scanned} onClose={() => setScan(false)} /></div>}
    </>
  )
}
