// 검증식 Total ≈ a·Meta + b·Fit + c 의 최소제곱. 평균을 빼고 2×2 정규방정식으로 풉니다
// (프로토타입 check_athena.py의 numpy lstsq와 같은 값).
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
