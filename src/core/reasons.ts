// 순위 목록과 1위 카드의 이유 칩 [색 클래스, 문구]. 프로토타입 reasons()와 같고, 시작 픽의 예상 상성 칩만 더했습니다.
import type { Eval, GameData } from '../types.ts';
import { CL, MU_L, josa } from './ko.ts';

export function reasons(d: GameData, r: Eval): [string, string][] {
  const out: [string, string][] = [];
  const det = r.det;
  const name = (id: string) => d.by[id].name;
  const good = det.enemies.filter(e => e.v !== null && e.v >= 1).sort((a, b) => b.v! - a.v!);
  const bad = det.enemies.filter(e => e.v !== null && e.v <= -1).sort((a, b) => a.v! - b.v!);
  // 시작 픽(상대를 모를 때): 자주 나오는 영웅 기준 예상 상성이 뚜렷할 때만
  if (det.exp && det.cMean !== undefined) {
    if (det.cMean >= 0.3) out.push(['p1', '자주 나오는 상대에 유리']);
    else if (det.cMean <= -0.3) out.push(['n1', '자주 나오는 상대에 불리']);
  }
  if (bad.length && bad[0].v! <= -1.5) out.push(['n2', `${name(bad[0].id)}에게 매우 불리`]);
  for (const e of good.slice(0, 2)) out.push([CL(e.v!), `${name(e.id)}에게 ${MU_L(e.v!)}`]);
  if (bad.length && bad[0].v! > -1.5) out.push(['n1', `${name(bad[0].id)}에게 불리`]);
  const fr = det.allies.filter(a => a.v !== null && a.v >= 1).sort((a, b) => b.v! - a.v!)[0];
  if (fr) out.push(['p1', `${name(fr.id)}${josa(name(fr.id), '과', '와')} 시너지`]);
  if (det.st) {
    if (det.rec) out.push(['o1', '나무위키 맵 추천']);
    else if (det.st[3] >= 80) out.push(['o1', `맵 적합 ${Math.round(det.st[3])}`]);
    else if (det.st[3] <= 20) out.push(['z0', `맵 적합 ${Math.round(det.st[3])}`]);
  }
  return out;
}
