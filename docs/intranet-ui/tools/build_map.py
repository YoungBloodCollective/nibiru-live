import json, math, sys
src, out = sys.argv[1], sys.argv[2]
d = json.load(open(src, encoding='utf-8'))
VENUE = [[-143.5,-281.5],[-202.5,-181.5],[-217.5,-141.5],[-282.5,31],[-235.5,55.5],[117,184],[116,215],[183.5,260.5],[195,233],[156,209.5],[243.5,11.5],[289,18],[308,-27],[266.5,-46.5],[283,-98.5],[336.5,-92],[308.5,-138.5],[259.5,-157],[229.5,-113.5],[-9.5,-196.5],[-13.5,-234]]
th = -math.atan2(184-55.5, 117+235.5)
c, s = math.cos(th), math.sin(th)
rot = lambda p: (p[0]*c - p[1]*s, p[0]*s + p[1]*c)
vr = [rot(p) for p in VENUE]
PAD = 14
minx = min(p[0] for p in vr) - PAD; miny = min(p[1] for p in vr) - PAD
W = round(max(p[0] for p in vr) - minx + PAD); H = round(max(p[1] for p in vr) - miny + PAD)
def T(p):
    x, y = rot(p); return (round(x - minx), round(y - miny))
def path(ring):
    pts = []
    for p in ring:
        q = T(p)
        if not pts or pts[-1] != q: pts.append(q)
    if len(pts) > 1 and pts[0] == pts[-1]: pts.pop()
    if len(pts) < 3: return ''
    return 'M' + 'L'.join(f'{x} {y}' for x, y in pts) + 'Z'
def inside(p, poly):
    x, z = p; ins = False
    for i in range(len(poly)):
        xi, zi = poly[i]; xj, zj = poly[i-1]
        if (zi > z) != (zj > z) and x < (xj-xi)*(z-zi)/(zj-zi)+xi: ins = not ins
    return ins
cen = lambda r: (sum(p[0] for p in r)/len(r), sum(p[1] for p in r)/len(r))
near = lambda r: inside(cen(r), VENUE) or any(inside(p, VENUE) for p in r)
paved = ''.join(path(s['ring']) for s in d['surfaces'] if s['t'] in ('alee','piațetă','beton') and near(s['ring']))
grass = ''.join(path(s['ring']) for s in d['surfaces'] if s['t'] == 'iarbă' and near(s['ring']))
B = {b['id']: b for b in d['buildings']}
SPECIAL = {'nib-146','nib-147'}
bld = ''; perim = ''
for b in d['buildings']:
    if b['id'] in SPECIAL or not inside(cen(b['ring']), VENUE): continue
    if b['model'] == 'perimeter': perim += path(b['ring'])
    else: bld += path(b['ring'])
padel = path(B['nib-146']['ring']) + path(B['nib-147']['ring'])
pc = cen(B['nib-146']['ring'] + B['nib-147']['ring'])
A = {
  'arena': T((17.2, 71.7)), 'beer': T((-124.6, -187.7)), 'fool': T((108.3, 41.8)),
  'promenade': T((165.5, -19.6)), 'padel': T(pc), 'bt': T(cen(B['nib-148']['ring'])),
}
data = {'w': W, 'h': H, 'venue': path(VENUE), 'grass': grass, 'paved': paved, 'bld': bld, 'perim': perim, 'padel': padel, 'at': A}
js = ('// Harta festivalului, simplificată. Generată din src/data/nibiru.json al repo-ului nibiru-live\n'
      '// (snapshot al hărții publice nibiru.net/harta, 2026-12-08). Rotită cu %.1f°, ca incinta să stea dreaptă; unități: metri.\n'
      'window.MAP = %s;\n') % (math.degrees(th), json.dumps(data, separators=(',', ':')))
open(out, 'w', encoding='utf-8').write(js)
print(W, H, len(js), A)
