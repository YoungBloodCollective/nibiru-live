import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { Btn, cx, INPUT } from '../intranet/kit'
import type { AdminOffer } from './store'
import { addNote, removeNote } from './engine'
import { CARD, CardHeader, hhmm, useFmt } from './ui'

export function Notes({ a, className, compact }: { a: AdminOffer; className?: string; compact?: boolean }) {
  const { t } = useFmt()
  const [text, setText] = useState('')
  const notes = a.notes ?? []
  const add = () => {
    if (!text.trim()) return
    addNote(a.offer.id, text)
    setText('')
  }
  return (
    <div data-slot="card" className={cx(CARD, 'gap-3', compact ? 'py-4' : 'py-5', className)}>
      <CardHeader title={t('Note', 'Notes')} desc={t('Doar pentru echipa ta. Nu ajung pe telefoane.', 'Only for your team. They never reach phones.')} />
      <div data-slot="card-content" className="grid gap-3 px-6">
        <form className="flex gap-2" onSubmit={e => { e.preventDefault(); add() }}>
          <input aria-label={t('Notă nouă', 'New note')} value={text} maxLength={500} onChange={e => setText(e.target.value)} placeholder={t('De exemplu: coadă mare la 18:30', 'For example: long queue at 18:30')} className={cx(INPUT, 'h-8 min-w-0 flex-1')} />
          <Btn s="sm" type="submit" disabled={!text.trim()}><Plus /> {t('Adaugă', 'Add')}</Btn>
        </form>
        {notes.length === 0 ? <p className="admin-caption text-muted-foreground">{t('Încă nicio notă.', 'No notes yet.')}</p> : (
          <ul className={cx('grid gap-2 overflow-y-auto pr-1', compact ? 'max-h-[52px]' : 'max-h-[200px]')} aria-label={t('Note', 'Notes')}>
            {notes.map(n => (
              <li key={n.id} className="group grid grid-cols-[40px_1fr_auto] items-start gap-2">
                <span className="admin-caption pt-px text-muted-foreground tabular-nums">{hhmm(n.at)}</span>
                <span className="text-sm break-words">{n.text}</span>
                <button type="button" onClick={() => removeNote(a.offer.id, n.id)} aria-label={t('Șterge nota', 'Delete note')} className="rounded-sm p-0.5 text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"><X className="size-3.5" /></button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
