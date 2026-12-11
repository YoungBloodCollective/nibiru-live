# Nibiru Live

Harta care îți spune ce să faci acum. Prototip de hackathon peste harta publică Nibiru (Galaxia Festival 2027, date demo).

- Spec: `docs/nibiru-live/SPEC-NIBIRU-LIVE.md` (v1.0, 8 decembrie 2026), stare: `HANDOFF.md`, scriptul de demo: `DEMO.md`.
- Pornit din motorul BP Map (React 19 + React Three Fiber + Vite 8).

```bash
npm install
npm run dev
npm test
npm run test:e2e
```

Datele venue-ului vin din `src/data/nibiru.json`, generat o singură dată cu `npm run snapshot -- <chunk.js>` din scriptul public al hărții nibiru.net/harta. Nimic nu se cere de la Nibiru la runtime.

Fundal: © OpenStreetMap contributors (ODbL).
