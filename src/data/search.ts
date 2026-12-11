export const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
export const words = (q: string) => norm(q).split(/\s+/).filter(Boolean)
export const matches = (text: string, ws: string[]) => { const t = norm(text); return ws.every(w => t.includes(w)) }
