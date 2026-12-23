"""시즌별(그해를 뺀) 모델과 전체 모델을 public/models/usual-price 에 쓴다.

파일 = float16 가중치. 신경망 SEEDS 개를 [W1(h×d) b1 W2(h×h) b2 W3(1×h) b3] 순서로 이어 붙인다.
"""
import json, os
from collections import defaultdict
from evaluate import *

OUT, SEEDS = "public/models/usual-price", 3
cfg = {**json.load(open("ml/config.json")), "seeds": SEEDS}
REL = {k: cfg.pop(k) for k in ("relative", "premium", "own")}
LEVELS = [.1, .9]

def season(y):
    """y 를 뺀 학습 결과. y=0 이면 전체."""
    tr, te = YEAR != y, (YEAR == y) if y else YEAR > 0
    a, t, b, base = anchored(tr, te, **REL)
    models = train(a, t, **cfg)
    for m in models:  # 배포할 정밀도로 줄인 값으로 검산한다
        for p in m.parameters(): p.data = p.data.half().float()
    w = np.concatenate([p.detach().numpy().ravel() for m in models for p in m.parameters()]).astype("<f2")
    return y, w, fit_stats(F, tr), predict(models, b) + base, b

def spread(pred, years):
    """실제/통상 가격 비율의 80% 범위 — 조합·전국 × 하루·7거래일 묶음."""
    out = {}
    for scope in ("union", "national"):
        for name, span in (("day", 1), ("range", 7)):
            acc = defaultdict(lambda: [0., 0.])
            keys = defaultdict(set)
            for i, r in enumerate(rows): keys[(r[0][:4], r[3], r[2] if scope == "union" else "")].add(r[0])
            idx = {k: {d: n // span for n, d in enumerate(sorted(v))} for k, v in keys.items()}
            for i, r in enumerate(rows):
                k = (r[0][:4], r[3], r[2] if scope == "union" else "")
                c = acc[k + (idx[k][r[0]],)]; c[0] += r[4] * r[5]; c[1] += r[4] * np.exp(pred[i])
            out[f"{scope}.{name}"] = [round(float(x), 4) for x in np.quantile([c[0] / c[1] for c in acc.values()], LEVELS)]
    return out

if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    years = sorted(set(YEAR.tolist())); pred = np.zeros(len(Y)); meta = {}; fixture = []
    with ProcessPoolExecutor(WORKERS, mp_context=mp.get_context("spawn")) as pool:
        for y, w, s, p, b in pool.map(season, years + [0]):
            name = str(y) if y else "all"; w.tofile(f"{OUT}/{name}.bin")
            meta[name] = {k: [round(float(v), 8) for v in x] for k, x in s.items()}
            if y: pred[YEAR == y] = p
            if y in (2017, 2026):
                ix = np.where(YEAR == y)[0]
                for j in range(0, len(ix), max(1, len(ix) // 12)):
                    r = rows[ix[j]]
                    fixture.append(dict(date=r[0], union=r[2], grade=GRADES[r[3]], input=[round(float(v), 6) for v in b[j]], logPrice=round(float(p[j]), 6)))
    size = b.shape[1]
    json.dump(dict(inputSize=size, hidden=cfg["h"], networks=SEEDS, grades=GRADES, unions=U, regions=R, spread=spread(pred, years), stats=meta), open(f"{OUT}/manifest.json", "w"), ensure_ascii=False)
    os.makedirs("src/utils/interpretation/__tests__", exist_ok=True)
    json.dump(fixture, open("src/utils/interpretation/__tests__/parity.fixture.json", "w"), ensure_ascii=False)
    print("시즌을 뺀 오차 중앙값 %.2f%%" % (np.median(err(pred, Y)) * 100), spread(pred, years))
