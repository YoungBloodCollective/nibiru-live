import type { WheelSegment } from './challenges'

export interface QuizQuestion { q: string; options: string[]; answer: number }
export interface LeaderboardEntry { name: string; score: number }

export interface Activity {
  poiId: string
  type: 'basketball' | 'wheel' | 'quiz'
  title: string
  how: string
  waitMinutes: number
  full?: boolean
  maxAttempts: number
  segments?: (WheelSegment & { points: number })[]
  quiz?: QuizQuestion[]
  seed: LeaderboardEntry[]
}

export const ACTIVITIES: Activity[] = [
  {
    poiId: 'nib-145', type: 'basketball', title: 'Aruncări la coș', how: '3 aruncări în 10 secunde. Apasă „Aruncă” când mingea e în dreptul coșului.', waitMinutes: 5, maxAttempts: 3,
    seed: [{ name: 'Andrei', score: 280 }, { name: 'Ioana', score: 250 }, { name: 'Radu', score: 210 }, { name: 'Maria', score: 160 }, { name: 'Vlad', score: 120 }],
  },
  {
    poiId: 'nib-204', type: 'basketball', title: 'Coș rapid', how: '3 aruncări în 10 secunde. Apasă „Aruncă” când mingea e în dreptul coșului.', waitMinutes: 2, maxAttempts: 3,
    seed: [{ name: 'Bianca', score: 300 }, { name: 'Tudor', score: 230 }, { name: 'Ana', score: 200 }, { name: 'Mihai', score: 150 }, { name: 'Elena', score: 90 }],
  },
  {
    poiId: 'nib-208', type: 'basketball', title: 'Ring Toss', how: '3 inele în 10 secunde. Apasă „Aruncă” când inelul e în dreptul țintei.', waitMinutes: 0, maxAttempts: 3,
    seed: [{ name: 'Cristi', score: 260 }, { name: 'Daria', score: 240 }, { name: 'Sorin', score: 180 }, { name: 'Alexia', score: 130 }, { name: 'Matei', score: 70 }],
  },
  {
    poiId: 'nib-205', type: 'wheel', title: 'Hook a Duck', how: 'Prinde o rățușcă și vezi câte puncte are.', waitMinutes: 8, maxAttempts: 3,
    segments: [
      { id: 'd1', label: '300 puncte', isWin: true, points: 300 },
      { id: 'd2', label: '50 puncte', isWin: true, points: 50 },
      { id: 'd3', label: '150 puncte', isWin: true, points: 150 },
      { id: 'd4', label: '0 puncte', isWin: false, points: 0 },
      { id: 'd5', label: '100 puncte', isWin: true, points: 100 },
      { id: 'd6', label: '200 puncte', isWin: true, points: 200 },
    ],
    seed: [{ name: 'Larisa', score: 300 }, { name: 'George', score: 200 }, { name: 'Irina', score: 200 }, { name: 'Paul', score: 150 }, { name: 'Oana', score: 100 }],
  },
  {
    poiId: 'nib-091', type: 'quiz', title: 'Quiz Galaxia', how: '3 întrebări despre festival. 100 de puncte pe răspuns corect.', waitMinutes: 0, maxAttempts: 3,
    quiz: [
      { q: 'Cum se numește planeta care dă numele parcului?', options: ['Nibiru', 'Kepler', 'Vega'], answer: 0 },
      { q: 'Pe ce scenă cântă headlinerii?', options: ['Dome Stage', 'Main Stage', 'Scena 01'], answer: 1 },
      { q: 'Unde e Main Stage?', options: ['Pe plajă', 'În Nibiru Arena', 'Lângă camping'], answer: 1 },
    ],
    seed: [{ name: 'Sara', score: 300 }, { name: 'Dan', score: 300 }, { name: 'Ilinca', score: 200 }, { name: 'Victor', score: 200 }, { name: 'Roxana', score: 100 }],
  },
]

export const ACTIVITY_BY_POI: Record<string, Activity> = Object.fromEntries(ACTIVITIES.map(a => [a.poiId, a]))
