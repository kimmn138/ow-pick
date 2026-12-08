// 검증식 Total ≈ a·Meta + b·Fit + c 계산.
// fit3: 최소제곱. 평균을 빼고 2×2 정규방정식으로 풉니다(프로토타입 check_athena.py의 numpy lstsq와 같은 값). a가 0.8 근처인지 볼 때 씀.
// fitMinimax: a를 고정한 최소최대. 잔차 기준을 볼 때 씀.
export interface Fit {
  a: number;
  b: number;
  c: number;
  /** 각 점의 |실제 − 예측| */
  res: number[];
  maxRes: number;
}

export function fit3(x1: number[], x2: number[], y: number[]): Fit {
  const n = y.length;
  const mean = (v: number[]) => v.reduce((p, q) => p + q, 0) / n;
  const m1 = mean(x1);
  const m2 = mean(x2);
  const my = mean(y);
  let s11 = 0;
  let s12 = 0;
  let s22 = 0;
  let s1y = 0;
  let s2y = 0;
  for (let i = 0; i < n; i++) {
    const u = x1[i] - m1;
    const v = x2[i] - m2;
    const w = y[i] - my;
    s11 += u * u;
    s12 += u * v;
    s22 += v * v;
    s1y += u * w;
    s2y += v * w;
  }
  const det = s11 * s22 - s12 * s12;
  const a = (s1y * s22 - s2y * s12) / det;
  const b = (s2y * s11 - s1y * s12) / det;
  const c = my - a * m1 - b * m2;
  const res = y.map((v, i) => Math.abs(v - (a * x1[i] + b * x2[i] + c)));
  return { a, b, c, res, maxRes: Math.max(...res) };
}

/** 검증식 Total ≈ a·Meta + b·Fit + c 에서 a를 고정하고, b·c는 '가장 큰 잔차가 가장 작아지도록'(최소최대) 고릅니다.
 *  "어떤 b, c로 모든 영웅이 잔차 기준 안에 드는가"를 그대로 묻는 방법입니다.
 *  Total · Meta · Fit이 모두 소수 첫째 자리로 반올림돼 있어서 반올림만으로도 잔차가 0.05·(1 + a + b)까지 나옵니다.
 *  최소제곱은 잔차 제곱합을 줄이는 방법이라, 가장 큰 잔차는 이 방법보다 커질 수 있습니다. */
export function fitMinimax(x1: number[], x2: number[], y: number[], a: number): Omit<Fit, 'a'> {
  const u = y.map((v, i) => v - a * x1[i]);
  const range = (b: number): [number, number] => {
    let lo = Infinity;
    let hi = -Infinity;
    for (let i = 0; i < u.length; i++) {
      const r = u[i] - b * x2[i];
      if (r < lo) lo = r;
      if (r > hi) hi = r;
    }
    return [lo, hi];
  };
  // b를 정하면 가장 좋은 c는 (u − b·Fit)의 최솟값과 최댓값의 가운데이고, 그때 가장 큰 잔차는 (최댓값 − 최솟값)/2.
  // 이 값은 b에 대해 볼록하므로 삼분 탐색으로 최솟점을 찾습니다.
  const width = (b: number) => {
    const [lo, hi] = range(b);
    return hi - lo;
  };
  let lo = -10;
  let hi = 10;
  for (let k = 0; k < 200; k++) {
    const p = lo + (hi - lo) / 3;
    const q = hi - (hi - lo) / 3;
    if (width(p) <= width(q)) hi = q;
    else lo = p;
  }
  const b = (lo + hi) / 2;
  const [mn, mx] = range(b);
  const c = (mn + mx) / 2;
  const res = u.map((v, i) => Math.abs(v - b * x2[i] - c));
  return { b, c, res, maxRes: Math.max(...res) };
}
