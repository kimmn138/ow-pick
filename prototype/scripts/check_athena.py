# OW ATHENA 표 검증: 맵마다 Total ≈ a×Meta + b×Fit + c (a≈0.8) 가 잔차 0.1 이내로 맞는지 확인
# 사용법: python3 scripts/check_athena.py [CSV 폴더]
import csv, glob, os, sys, pathlib
import numpy as np
DIR = sys.argv[1] if len(sys.argv) > 1 else str(pathlib.Path(__file__).resolve().parent.parent / 'data' / 'athena')
for f in sorted(glob.glob(os.path.join(DIR, '*.csv'))):
    if '_overall' in f: continue
    rows = list(csv.DictReader(open(f, encoding='utf-8')))
    M = np.array([[float(r['meta']), float(r['fit']), 1.0] for r in rows])
    t = np.array([float(r['total']) for r in rows])
    coef, *_ = np.linalg.lstsq(M, t, rcond=None)
    res = t - M @ coef
    worst = sorted(zip(np.abs(res), [r['hero'] for r in rows]), reverse=True)[:3]
    print(f"{os.path.basename(f):28s} a={coef[0]:.4f} b={coef[1]:.4f} c={coef[2]:.3f}  maxres={np.abs(res).max():.3f}  worst={[(h, round(float(v),2)) for v,h in worst]}")
