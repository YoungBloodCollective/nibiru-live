export interface MenuItem { id: string; name: string; price: number }
export interface FoodStand { poiId: string; cuisine: string; prepMinutes: number; menu: MenuItem[]; opensAt?: number }

const m = (id: string, rows: [string, number][]): MenuItem[] => rows.map(([name, price], i) => ({ id: `${id}-${i}`, name, price }))

export const FOOD: FoodStand[] = [
  { poiId: 'nib-183', cuisine: 'cartofi', prepMinutes: 4, menu: m('cart', [['Cartofi belgieni + sos', 28], ['Cartofi cu cheddar și bacon', 36], ['Cartofi dulci', 32]]) },
  { poiId: 'nib-184', cuisine: 'grătar', prepMinutes: 6, menu: m('mici', [['5 mici + muștar', 35], ['Mici + cartofi', 42], ['Bere 0.5', 18]]) },
  { poiId: 'nib-185', cuisine: 'asiatic', prepMinutes: 7, menu: m('bao', [['Bao cu porc', 32], ['Bao cu pui crocant', 30], ['Pizza margherita', 38]]) },
  { poiId: 'nib-182', cuisine: 'pui', prepMinutes: 6, menu: m('aug', [['Pulpe rumenite', 38], ['Wrap cu pui', 34], ['Salată de varză', 12]]) },
  { poiId: 'nib-181', cuisine: 'burgeri', prepMinutes: 8, menu: m('burgr', [['Burger clasic', 42], ['Cheeseburger dublu', 52], ['Cartofi', 15]]) },
  { poiId: 'nib-222', cuisine: 'pizza', prepMinutes: 9, menu: m('dom', [['Felie pepperoni', 18], ['Felie margherita', 15], ['Pizza întreagă', 55]]) },
  { poiId: 'nib-212', cuisine: 'shaorma', prepMinutes: 5, menu: m('shao', [['Shaorma mică', 30], ['Shaorma mare', 38], ['Ayran', 10]]) },
  { poiId: 'nib-264', cuisine: 'BBQ', prepMinutes: 10, menu: m('bbq', [['Pulled pork sandwich', 45], ['Coaste afumate', 62], ['Coleslaw', 14]]), opensAt: 22 * 60 },
]

export const pickupTime = (now: number, wait: number, prep: number) => now + wait + prep + 2

export const FOOD_BY_POI: Record<string, FoodStand> = Object.fromEntries(FOOD.map(f => [f.poiId, f]))
