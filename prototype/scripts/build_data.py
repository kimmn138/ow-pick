import json, csv, re, os
# 사용법: python3 scripts/build_data.py --owc <guide-data.tar.gz를 푼 폴더>
#   --owc     owc 릴리스(guide-data.tar.gz)를 푼 폴더. 그 안에 src/data/overwatch.json, guide.json 이 있어야 함
#   --athena  OW ATHENA 표를 CSV로 저장한 폴더 (기본: prototype/data/athena)
#   --out     JSON을 쓸 폴더 (기본: prototype/)
# 결과: heroes.json, maps.json (사이트가 쓰는 파일), matchups.json, synergies.json (상대법·궁합 본문, 프로토타입은 아직 안 씀)
import argparse, pathlib
HERE = pathlib.Path(__file__).resolve().parent
ap = argparse.ArgumentParser()
ap.add_argument('--owc', required=True)
ap.add_argument('--athena', default=str(HERE.parent / 'data' / 'athena'))
ap.add_argument('--out', default=str(HERE.parent))
args = ap.parse_args()
SRC = str(pathlib.Path(args.owc) / 'src' / 'data')
ATH = args.athena
OUT = args.out
ow = json.load(open(f'{SRC}/overwatch.json', encoding='utf-8'))
g = json.load(open(f'{SRC}/guide.json', encoding='utf-8'))

NAME2ID = {"Soldier: 76":"soldier-76","Torbjörn":"torbjorn","Lúcio":"lucio","D.Va":"d-va","D.Mon":"d-mon",
           "Wrecking Ball":"wrecking-ball","Junker Queen":"junker-queen","Jetpack Cat":"jetpack-cat"}
def hid(n): return NAME2ID.get(n, n.lower().replace(' ', '-'))

SLUG = {"남극-반도":"antarctic-peninsula","네팔":"nepal","리장-타워":"lijiang-tower","부산":"busan","사모아":"samoa",
 "오아시스":"oasis","일리오스":"ilios","66번-국도":"route-66","감시-기지-지브롤터":"watchpoint-gibraltar",
 "그림스뵈튼":"grimsvotn","도라도":"dorado","리알토":"rialto","샴발리-수도원":"shambali-monastery",
 "서킷-로얄":"circuit-royal","쓰레기촌":"junkertown","하바나":"havana","네온-교차로":"neon-junction",
 "눔바니":"numbani","미드타운":"midtown","블리자드-월드":"blizzard-world","아이헨발데":"eichenwalde",
 "왕의-길":"king-s-row","파라이수":"paraiso","할리우드":"hollywood","뉴-퀸-스트리트":"new-queen-street",
 "루나사피":"runasapi","이스페란사":"esperanca","콜로세오":"colosseo","뉴-정크-시티":"new-junk-city",
 "수라바사":"suravasa","아틀리스":"aatlis"}

heroes = ow['heroes']                       # 54, role-grouped order
order = [h['id'] for h in heroes]
idx = {h: i for i, h in enumerate(order)}
DIG = {'veryBad':'0','bad':'1','neutral':'2','good':'3','veryGood':'4'}

overall = {hid(r['hero']): r for r in csv.DictReader(open(f'{ATH}/_overall.csv', encoding='utf-8'))}
assert set(overall) == set(order), set(order) ^ set(overall)

def fn_fix(body, note):
    notes = [x.strip() for x in (note or '').split('\n') if x.strip()]
    body = re.sub(r'\{\{fn:(\d+)\}\}', lambda m: f'[{int(m.group(1))+1}]', body or '')
    return body.strip(), notes

def rating_string(src):
    s = ['.'] * len(order)
    for m in src:
        if m['target'] in idx: s[idx[m['target']]] = DIG[m['rating']]
    return ''.join(s)

hero_recs = []
for h in heroes:
    o = overall[h['id']]
    sub = o['role'].split('/')[1]
    hero_recs.append({
        'id': h['id'], 'name': h['name'], 'en': o['hero'], 'role': h['role'], 'sub': sub, 'page': h['page'],
        'tier': o['tier'], 'meta': float(o['meta']), 'win': float(o['win']), 'pick': float(o['pick']), 'ban': float(o['ban']),
        'mu': rating_string(ow['matchups'].get(h['id'], [])),
        'sy': rating_string(g['heroSynergies'].get(h['id'], [])),
    })

map_recs = []
for mode in g['mapModes']:
    for mp in mode['maps']:
        slug = SLUG[mp['id']]
        rows = list(csv.DictReader(open(f'{ATH}/{slug}.csv', encoding='utf-8')))
        st = {}
        for r in rows:
            st[hid(r['hero'])] = [r['tier'], float(r['total']), float(r['meta']), float(r['fit']), float(r['win']), float(r['pick']), float(r['ban'])]
        assert set(st) == set(order), (slug, set(order) ^ set(st))
        atk = [[r['id'], r.get('note')] for r in mp['attack']]
        dfn = [[r['id'], r.get('note')] for r in mp['defense']]
        sym = [a[0] for a in atk] == [d[0] for d in dfn]
        map_recs.append({'id': mp['id'], 'name': mp['name'], 'mode': mode['label'], 'slug': slug,
                         'page': mp['page'], 'sym': sym, 'atk': atk, 'def': dfn, 'st': st})

def text_recs(src):
    out = []
    for h in order:
        for m in src.get(h, []):
            if not m.get('body'): continue
            b, n = fn_fix(m['body'], m.get('note'))
            rec = {'h': h, 't': m['target'], 'b': b}
            if n: rec['n'] = n
            out.append(rec)
    return out

def dump_lines(path, arr):
    with open(path, 'w', encoding='utf-8') as f:
        f.write('[\n')
        f.write(',\n'.join(json.dumps(x, ensure_ascii=False, separators=(',', ':')) for x in arr))
        f.write('\n]\n')

dump_lines(f'{OUT}/heroes.json', hero_recs)
dump_lines(f'{OUT}/maps.json', map_recs)
dump_lines(f'{OUT}/matchups.json', text_recs(ow['matchups']))
dump_lines(f'{OUT}/synergies.json', text_recs(g['heroSynergies']))
for f in sorted(os.listdir(OUT)):
    p = f'{OUT}/{f}'; print(f, os.path.getsize(p), 'bytes'); json.load(open(p, encoding='utf-8'))
